import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

let definition

globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value
    }
  }
}

await import('../client.js')

const PRIMITIVES = {
  IconPauseOutlineRegular: function IconPause() {
    return null
  },
  IconPlayOutlineRegular: function IconPlay() {
    return null
  },
  Switch: function Switch() {
    return null
  }
}

/** A primitives build without the menu glyphs, for the capability-fallback case. */
const PRIMITIVES_WITHOUT_ICONS = {
  Switch: PRIMITIVES.Switch
}

/** Effects the React stub recorded, so the driver component can be exercised. */
const reactEffects = []

/**
 * Build the bundle's exports with a minimal module resolver.
 * @returns the client half's exported surface.
 */
function loadBundle(primitives = PRIMITIVES) {
  const react = {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: (initial) => [initial, () => {}],
    useSyncExternalStore: (subscribe, getSnapshot) => getSnapshot(),
    useEffect: (callback, deps) => {
      const cleanup = callback()
      reactEffects.push({ cleanup: typeof cleanup === 'function' ? cleanup : null, deps })
    }
  }
  const require = (id) => {
    if (id === 'react') return react
    if (id === '@deepseek-ai/dsh-client-ui-primitives') return primitives
    throw new Error(`unexpected require: ${id}`)
  }
  return definition.factory(require)
}

const bundle = loadBundle()
const {
  BATCH_EVENTS,
  DRIVER_ID,
  DRIVER_SLOT,
  ICON_KEY_RESUME,
  ICON_KEY_STOP,
  MENU_ACTION,
  MENU_ID,
  MENU_ORDER,
  MENU_TARGET,
  DEFAULT_ENABLED,
  MAX_BINDING_RETRIES,
  SCROLL_SELECTOR,
  advanceStall,
  createAutoLoader,
  createSessionToggle,
  nextAutoLoadAction,
  readerAtBottom,
  windowHead
} = bundle.__test

/**
 * A toggle left on — the state the reader leaves it in after clicking the ⋯ row.
 * @returns a toggle whose switch is on.
 */
function enabledToggle() {
  const toggle = createSessionToggle()
  toggle.set(true)
  return toggle
}

/**
 * Wait for a condition to hold, giving scheduled work a chance to run.
 * @param predicate - condition to poll.
 * @param timeoutMs - give-up delay.
 * @returns whether the condition held.
 */
async function waitFor(predicate, timeoutMs = 250) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return true
    await new Promise((resolve) => {
      setTimeout(resolve, 1)
    })
  }
  return predicate()
}

/**
 * Storage stub with programmable failures.
 * @param initial - initial stored value.
 * @returns storage-like object plus its writes.
 */
function createStorage(initial = null) {
  const state = { value: initial, writes: [], failRead: false, failWrite: false }
  return {
    state,
    getItem(key) {
      if (state.failRead) throw new Error('denied')
      return key === STORAGE_KEY ? state.value : null
    },
    setItem(key, value) {
      if (state.failWrite) throw new Error('quota')
      state.writes.push([key, value])
      state.value = value
    }
  }
}

/**
 * Fake scrollport plus the document that exposes it.
 * @param metrics - initial scrollport metrics.
 * @returns the element, the document, and a scroll dispatcher.
 */
function createFakeDocument(metrics = { scrollHeight: 1000, scrollTop: 0, clientHeight: 500 }) {
  const element = { ...metrics }
  const listeners = new Map()
  const document = {
    element,
    head: { appendChild: () => {} },
    createElement: () => ({ dataset: {}, textContent: '' }),
    querySelector: (selector) => (selector === SCROLL_SELECTOR ? element : null),
    addEventListener: (type, listener) => {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(listener)
    },
    removeEventListener: (type, listener) => {
      const bucket = listeners.get(type)
      if (bucket !== undefined) bucket.delete(listener)
    },
    listenerCount: (type = 'scroll') => listeners.get(type)?.size ?? 0,
    dispatch: (type) => {
      for (const listener of [...(listeners.get(type) ?? [])]) listener()
    },
    scroll: () => {
      for (const listener of [...(listeners.get('scroll') ?? [])]) listener()
    }
  }
  return { element, document }
}

/**
 * Fake document with one anchor row whose viewport offset can be moved, so a
 * prepend (content growing above the viewport) can be simulated.
 * @returns the scrollport element, the document, and the mutable row.
 */
function createAnchorDocument() {
  const element = { scrollHeight: 1000, scrollTop: 400, clientHeight: 500 }
  // The row sits at a fixed place in the flow, so its viewport offset follows the
  // scrollport. Modelling that matters: a correction moves scrollTop, which in the
  // real DOM moves the row back, so a re-asserted correction must be a no-op
  // instead of correcting twice.
  const row = {
    dataset: { chatAnchorKey: 'row-1' },
    flowTop: 500,
    height: 60,
    get rect() {
      return { top: row.flowTop - element.scrollTop, bottom: row.flowTop - element.scrollTop + row.height }
    },
    getBoundingClientRect: () => row.rect
  }
  const document = {
    element,
    head: { appendChild: () => {} },
    createElement: () => ({ dataset: {}, textContent: '' }),
    querySelector: (selector) => (selector === SCROLL_SELECTOR ? element : null),
    querySelectorAll: (selector) => (selector === '[data-chat-anchor-key]' ? [row] : []),
    addEventListener: () => {},
    removeEventListener: () => {},
    listenerCount: () => 0,
    dispatch: () => {},
    scroll: () => {}
  }
  return { element, document, row }
}

/**
 * Session/sessions stub that pages a fixed-size window backwards.
 * @param options - window size, head position, and whether pages advance.
 * @returns the sessions stub, the session stub, and observable run state.
 */
function createHarness(options = {}) {
  const pageSize = options.pageSize ?? 10
  const resolvableId = options.current ?? 'session-1'
  const state = {
    head: options.startHead ?? 40,
    hasMore: (options.startHead ?? 40) > 0,
    loadingOlder: false,
    pages: 0,
    runs: 0,
    runTargets: [],
    revision: 0,
    openState: options.openState ?? 'open',
    sessionUnsubscribes: 0,
    /** 0.2.2-rc.2 deferred paging: a fetched page waiting for `consumeOlder()`. */
    historyLoadStatus: 'idle',
    pendingPage: null,
    deferredLoads: 0,
    consumes: 0
  }
  const deferred = options.deferred === true
  const listeners = new Set()
  const publish = () => {
    for (const listener of [...listeners]) listener()
  }
  const events = {
    getSnapshot: () => ({
      entries: state.head === null ? [] : [{ event: { seq: state.head } }],
      hasMore: state.hasMore,
      revision: state.revision
    })
  }
  const session = {
    getSnapshot: () => ({
      sessionId: 'session-1',
      openState: state.openState,
      removed: false,
      hasMore: state.hasMore,
      loadingOlder: state.loadingOlder,
      historyLoadStatus: state.historyLoadStatus
    }),
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        state.sessionUnsubscribes += 1
      }
    },
    loadOlder: (loadOptions) => {
      // 0.2.2-rc.2: `{ deferConsumption: true }` fetches the page without publishing
      // it; `consumeOlder()` prepends it later. The legacy call still commits at once.
      const defer = deferred && loadOptions?.deferConsumption === true
      state.pages += 1
      if (defer) state.deferredLoads += 1
      state.loadingOlder = true
      state.historyLoadStatus = 'loading'
      publish()
      // One page per macrotask, like the real fetch round trip.
      return new Promise((resolve) => {
        setTimeout(() => {
          const advance = options.advance !== false && typeof state.head === 'number'
          if (defer) {
            state.pendingPage = advance ? pageSize : 0
            state.loadingOlder = false
            state.historyLoadStatus = advance ? 'pendingConsumption' : 'idle'
            if (!advance) state.hasMore = false
            publish()
            resolve()
            return
          }
          if (advance) {
            state.head = Math.max(0, state.head - pageSize)
            state.revision += 1
            if (state.head <= 0) state.hasMore = false
          }
          state.loadingOlder = false
          state.historyLoadStatus = 'idle'
          publish()
          resolve()
        }, 0)
      })
    },
    ...(deferred
      ? {
          /**
           * 0.2.2-rc.2: publish the page fetched by `loadOlder({ deferConsumption: true })`.
           * @returns whether a pending page was published.
           */
          consumeOlder: () => {
            if (state.historyLoadStatus !== 'pendingConsumption') return false
            state.consumes += 1
            state.loadingOlder = false
            state.historyLoadStatus = 'idle'
            state.pendingPage = null
            if (options.advance !== false && typeof state.head === 'number') {
              state.head = Math.max(0, state.head - pageSize)
              state.revision += 1
              if (state.head <= 0) state.hasMore = false
            }
            publish()
            return true
          }
        }
      : {}),
    /**
     * The Controller's jump loader: one request served as a continuous sequence of
     * prepends, one page per macrotask, until the window covers the target seq.
     */
    loadThrough: (seq) => {
      state.runs += 1
      state.runTargets.push(seq)
      state.loadingOlder = true
      publish()
      return new Promise((resolve) => {
        const page = () => {
          const before = state.head
          state.pages += 1
          if (options.advance !== false && typeof state.head === 'number') {
            state.head = Math.max(0, state.head - pageSize)
            state.revision += 1
            if (state.head <= 0) state.hasMore = false
          }
          publish()
          const advanced = state.head !== before
          const covered = typeof seq === 'number' && state.head <= seq
          if (state.hasMore === true && advanced && !covered) {
            setTimeout(page, 0)
            return
          }
          state.loadingOlder = false
          publish()
          resolve()
        }
        setTimeout(page, 0)
      })
    }
  }
  const harness = { current: { session, eventSource: events } }
  const sessions = {
    // The view hands over the identity; the Controller resolves it only while the
    // Session is retained, so an unknown id is an unretained Session.
    binding: (id) => {
      if (options.missingBinding === true) return undefined
      if (id !== resolvableId) return undefined
      return options.missingCapability === true ? { session: {} } : harness.current
    }
  }
  return { sessions, session, state, harness }
}

// --------------------------------------------------------------- pure decisions

test('treats unmeasurable scroll geometry as reading at the bottom', () => {
  assert.equal(readerAtBottom(null), true)
  assert.equal(readerAtBottom({ scrollHeight: 1000, scrollTop: 500, clientHeight: 500 }), true)
  assert.equal(readerAtBottom({ scrollHeight: 1000, scrollTop: 470, clientHeight: 500 }), true)
  assert.equal(readerAtBottom({ scrollHeight: 1000, scrollTop: 400, clientHeight: 500 }), false)
  assert.equal(readerAtBottom({ scrollHeight: Number.NaN, scrollTop: 0, clientHeight: 1 }), true)
  assert.equal(readerAtBottom({ scrollHeight: 1000, scrollTop: 436, clientHeight: 500 }, 64), true)
})

test('scores page progress by a moved window head', () => {
  assert.equal(advanceStall(0, 40, 30), 0)
  assert.equal(advanceStall(2, 40, 40), 3)
  assert.equal(advanceStall(2, 40, 41), 3)
  assert.equal(advanceStall(2, null, 40), 2)
  assert.equal(advanceStall(2, 40, null), 2)
})

test('decides the next auto-load action from the Session snapshot', () => {
  const base = {
    enabled: true,
    openState: 'open',
    removed: false,
    hasMore: true,
    loadingOlder: false,
    atBottom: true,
    readerScrolled: false,
    stalled: 0,
    maxStalled: 3
  }
  assert.equal(nextAutoLoadAction(base), 'page')
  assert.equal(nextAutoLoadAction({ ...base, enabled: false }), 'idle')
  assert.equal(nextAutoLoadAction({ ...base, openState: 'cold' }), 'wait')
  assert.equal(nextAutoLoadAction({ ...base, openState: 'loading' }), 'wait')
  assert.equal(nextAutoLoadAction({ ...base, openState: 'error' }), 'wait')
  assert.equal(nextAutoLoadAction({ ...base, removed: true }), 'idle')
  assert.equal(nextAutoLoadAction({ ...base, hasMore: false }), 'done')
  assert.equal(nextAutoLoadAction({ ...base, loadingOlder: true }), 'wait')
  // 0.2.2-rc.2: a fetched but unpublished page is consumed before anything else.
  assert.equal(nextAutoLoadAction({ ...base, pendingConsumption: true }), 'consume')
  assert.equal(nextAutoLoadAction({ ...base, pendingConsumption: true, hasMore: false }), 'consume')
  assert.equal(nextAutoLoadAction({ ...base, loadingOlder: true, pendingConsumption: true }), 'wait')
  // Away from the bottom only defers once the reader drives the viewport...
  assert.equal(nextAutoLoadAction({ ...base, atBottom: false }), 'page')
  assert.equal(nextAutoLoadAction({ ...base, atBottom: false, readerScrolled: true }), 'defer')
  // ...and a reader at the bottom keeps paging regardless.
  assert.equal(nextAutoLoadAction({ ...base, readerScrolled: true }), 'page')
  assert.equal(nextAutoLoadAction({ ...base, stalled: 3 }), 'idle')
  assert.equal(nextAutoLoadAction({ ...base, stalled: 2 }), 'page')
})

test('reads the window head defensively', () => {
  assert.equal(windowHead(undefined), null)
  assert.equal(windowHead({}), null)
  assert.equal(windowHead({ getSnapshot: () => ({ entries: [] }) }), null)
  assert.equal(windowHead({ getSnapshot: () => ({ entries: [{ event: { seq: 7 } }] }) }), 7)
  assert.equal(windowHead({
    getSnapshot: () => {
      throw new Error('unreadable')
    }
  }), null)
})

// ---------------------------------------------------------- auto-load toggle

test('starts closed, publishes changes, and remembers nothing', () => {
  assert.equal(DEFAULT_ENABLED, false, 'a Session must start closed')
  const toggle = createSessionToggle()
  assert.equal(toggle.get(), false)
  let notifications = 0
  const unsubscribe = toggle.subscribe(() => {
    notifications += 1
  })
  toggle.set(true)
  assert.equal(toggle.get(), true)
  assert.equal(notifications, 1)
  toggle.set(true)
  assert.equal(notifications, 1)
  unsubscribe()
  toggle.set(false)
  assert.equal(notifications, 1)
  // A page reload runs apply again; the new toggle starts closed, because nothing
  // was ever written anywhere.
  assert.equal(createSessionToggle().get(), false)
})

test('switching to another Session closes the switch again', () => {
  const { registrations, contributions, disposers } = mountBundle()
  const driver = registrations.find((registration) => registration.options.name === DRIVER_SLOT)
  const handles = driver.options.inject()
  assert.equal(typeof handles.startSession, 'function', 'the driver seat must open the Session')
  const row = registrations.find((registration) => registration.options.name === 'settings.general.item').options.inject()
  reactEffects.length = 0
  driver.component({ sessionId: 'session-1', ...handles })
  assert.deepEqual(reactEffects[0].deps, ['session-1', handles.attach, handles.detach, handles.startSession])
  // The reader turns auto-load on for this Session.
  contributions[0].resolve({ sessionId: 'session-1' }, new AbortController().signal)[0].run()
  assert.equal(row.getEnabled(), true)
  // Strict Mode re-mounts the same identity: the enable survives.
  reactEffects[0].cleanup()
  reactEffects.length = 0
  driver.component({ sessionId: 'session-1', ...handles })
  assert.equal(row.getEnabled(), true, 're-mounting the same Session must not close the switch')
  // A different identity is a new reading decision: closed again.
  reactEffects[0].cleanup()
  reactEffects.length = 0
  driver.component({ sessionId: 'session-2', ...handles })
  assert.equal(row.getEnabled(), false, 'another Session must start closed')
  assert.equal(contributions[0].resolve({ sessionId: 'session-2' }, new AbortController().signal)[0].label, 'dsh-auto-load-history/menu.resume')
  for (const disposer of disposers) disposer()
})

test('keeps the switch out of every storage the browser offers', () => {
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  for (const surface of ['localStorage', 'sessionStorage', 'STORAGE_KEY', 'indexedDB', 'document.cookie']) {
    assert.equal(source.includes(surface), false, `the switch must not be remembered, but client.js mentions ${surface}`)
  }
})

// ---------------------------------------------------------------- history loader// ---------------------------------------------------------------- history loader

test('asks once for the whole earlier history and loads it in', async () => {
  const { sessions, state } = createHarness({ startHead: 40, pageSize: 10 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  // One run through the jump loader covers the whole window (4 pages of 10).
  assert.equal(state.runs, 1)
  assert.deepEqual(state.runTargets, [0])
  assert.equal(state.pages, 4)
  assert.equal(state.sessionUnsubscribes, 0)
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 4)
  loader.dispose()
  assert.equal(state.sessionUnsubscribes, 1)
})

test('pulls a huge history in batches, keeping a gap between them', async () => {
  // One run swallowing the whole history commits too much at once: the main thread
  // stalls and the reader's scroll stops responding exactly when the load lands.
  const { sessions, state } = createHarness({ startHead: 2000, pageSize: 10 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null,
    batchGapMs: 0
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false, 500), true)
  assert.equal(state.runs > 1, true)
  assert.equal(state.runTargets[0], 2000 - BATCH_EVENTS)
  assert.equal(state.pages, 200)
  loader.dispose()
})

test('falls back to paging one page at a time without a jump loader', async () => {
  const { sessions, state, harness } = createHarness({ startHead: 30, pageSize: 10 })
  delete harness.current.session.loadThrough
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.runs, 0)
  assert.equal(state.pages, 3)
  loader.dispose()
})

test('stays idle while the preference is off and resumes when it turns on', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const preference = createSessionToggle()
  const loader = createAutoLoader({ sessions, preference, documentRef: () => null })
  loader.start()
  loader.attach('session-1')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.runs, 0)
  preference.set(true)
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.runs, 1)
  loader.dispose()
})

test('a run in flight is not interrupted, but no new run starts once the preference is off', async () => {
  const { sessions, state } = createHarness({ startHead: 200, pageSize: 10 })
  const preference = enabledToggle()
  const loader = createAutoLoader({ sessions, preference, documentRef: () => null })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.runs >= 1), true)
  preference.set(false)
  // The run the Controller is already serving plays out...
  assert.equal(await waitFor(() => state.hasMore === false), true)
  const runs = state.runs
  // ...and more history becoming available does not start another one.
  state.hasMore = true
  state.head = 200
  await new Promise((resolve) => {
    setTimeout(resolve, 20)
  })
  assert.equal(state.runs, runs)
  loader.dispose()
})

test('defers once the reader drives the viewport away and resumes on return', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { element, document } = createFakeDocument({ scrollHeight: 1000, scrollTop: 500, clientHeight: 500 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  // More history shows up while the reader is mid-flow: the next run waits.
  state.hasMore = true
  state.head = 20
  element.scrollTop = 0
  document.dispatch('wheel')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  const runs = state.runs
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.runs, runs)
  assert.equal(document.listenerCount('scroll'), 1)
  // Returning to the bottom resumes.
  element.scrollTop = 500
  document.scroll()
  assert.equal(await waitFor(() => state.runs > runs), true)
  assert.equal(document.listenerCount('scroll'), 0)
  loader.dispose()
})

test('resumes by itself once the reader settles', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { element, document } = createFakeDocument({ scrollHeight: 1000, scrollTop: 500, clientHeight: 500 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document,
    readerIdleMs: 40
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  // More history shows up while the reader is driving the viewport away from the
  // bottom: the next run waits for them to settle.
  state.hasMore = true
  state.head = 20
  element.scrollTop = 0
  document.dispatch('wheel')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  const runs = state.runs
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.runs, runs)
  // A settled reader must not be left with half a history — the run resumes.
  assert.equal(await waitFor(() => state.runs > runs, 300), true)
  loader.dispose()
})

test('holds the reader anchor across a prepend', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { element, document, row } = createAnchorDocument()
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document,
    requestAnimationFrame: (callback) => {
      callback()
      return 0
    }
  })
  loader.start()
  loader.attach('session-1')
  // A prepend lands: the flow grows above the viewport and the anchored row slides
  // down. DSH corrects this for its own paging button; automatic paging must too.
  row.flowTop += 300
  element.scrollHeight = 1300
  assert.equal(await waitFor(() => element.scrollTop === 700, 300), true)
  assert.equal(state.runs > 0, true)
  loader.dispose()
})

test('corrects the reader anchor on the landing task and re-asserts it on the next frames', async () => {
  // Measured on 0.2.1-rc.2: waiting two frames before the first correction painted the
  // reader's viewport 19173px away from their anchor for ~29-31ms on the first prepend.
  // The correction must therefore land on the same task as the prepend, and the frame
  // re-assertions must still repair a row that a late layout pass moves again.
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { element, document, row } = createAnchorDocument()
  const frames = []
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document,
    requestAnimationFrame: (callback) => {
      frames.push(callback)
      return frames.length
    }
  })
  const flushFrame = () => {
    for (const callback of frames.splice(0)) callback()
  }
  loader.start()
  loader.attach('session-1')
  // The prepend commits above the viewport: the flow grows and the row slides down.
  row.flowTop += 300
  element.scrollHeight = 1300
  assert.equal(await waitFor(() => state.pages > 0 && state.loadingOlder === false), true)
  // No frame has run yet, and the anchor is already back where the reader had it.
  assert.equal(frames.length > 0, true)
  assert.equal(element.scrollTop, 700)
  // The frame re-assertions are no-ops while the row stayed put.
  flushFrame()
  assert.equal(element.scrollTop, 700)
  // A late layout pass pushes the row down again: the next frame repairs it.
  row.flowTop += 60
  flushFrame()
  assert.equal(element.scrollTop, 760)
  loader.dispose()
})

test('keeps paging while the viewport is away from the bottom but the reader never scrolled', async () => {
  // The Conversation places the viewport itself when a Session opens, and DSH keeps
  // compensating while pages land; neither is a reason to stop before the window
  // covers the whole history (the reader should not have to scroll to trigger it).
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { document } = createFakeDocument({ scrollHeight: 1000, scrollTop: 0, clientHeight: 500 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.pages, 2)
  assert.equal(document.listenerCount('scroll'), 0)
  loader.dispose()
})

test('a fresh attach starts without inherited reader intent', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10 })
  const { element, document } = createFakeDocument({ scrollHeight: 1000, scrollTop: 500, clientHeight: 500 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => document
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  // The reader drives the viewport away from the bottom in this Session...
  element.scrollTop = 0
  document.dispatch('wheel')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  // ...and the next view (same id, new generation) starts with a clean slate: its
  // viewport placement is the Conversation's again, so paging continues.
  state.hasMore = true
  state.head = 40
  loader.detach('session-1')
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  loader.dispose()
})

test('gives up after runs that never extend the window', async () => {
  const { sessions, state } = createHarness({ startHead: 40, advance: false })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.runs >= 3), true)
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.runs, 3)
  loader.dispose()
})

test('waits for an open Session before paging', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10, openState: 'cold' })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 0)
  state.openState = 'open'
  loader.drive()
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.pages, 2)
  loader.dispose()
})

test('stays inert when the Session face lacks the audited capability', async () => {
  const { sessions, state } = createHarness({ missingCapability: true })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  assert.doesNotThrow(() => loader.start())
  assert.doesNotThrow(() => loader.attach('session-1'))
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 0)
  loader.dispose()
})

test('retries a Session binding the view painted ahead of, then gives up', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10, missingBinding: true })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 0)
  assert.equal(await waitFor(() => state.pages === 0, 50), true)
  loader.dispose()
  assert.equal(MAX_BINDING_RETRIES > 0, true)
})

test('follows the identity the view hands over, not a stored selection', async () => {
  const { sessions, state } = createHarness({ startHead: 20, pageSize: 10, current: 'session-2' })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  // The unretained identity resolves to nothing, so nothing is paged.
  loader.attach('session-1')
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 0)
  // Switching the view to the retained Session starts the run.
  loader.attach('session-2')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.pages, 2)
  // The unmount of the replaced view must not unbind the Session that replaced it.
  loader.detach('session-1')
  assert.equal((await waitFor(() => state.pages === 2, 20)), true)
  loader.dispose()
})

test('rc.2 deferred paging: fetch without commit, then consume in the scheduled slot', async () => {
  const { sessions, state } = createHarness({ startHead: 40, pageSize: 10, deferred: true })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.runs, 0, 'deferred path must not use the jump loader')
  assert.equal(state.deferredLoads, 4, 'four deferred fetches for a four-page window')
  assert.equal(state.consumes, 4, 'each fetched page is consumed exactly once')
  assert.equal(state.pages, 4)
  loader.dispose()
})

test('a refused consume drops the run bookkeeping and fetches again', async () => {
  const { sessions, session, state } = createHarness({ startHead: 20, pageSize: 10, deferred: true })
  const realConsume = session.consumeOlder
  let refusals = 0
  session.consumeOlder = () => {
    if (refusals === 0) {
      refusals += 1
      return false
    }
    return realConsume()
  }
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(refusals, 1, 'the invalidated page was refused once')
  assert.equal(state.deferredLoads, 2)
  loader.dispose()
})

test('survives a rejected run and a throwing load loader', async () => {
  const listeners = new Set()
  const publish = () => {
    for (const listener of [...listeners]) listener()
  }
  let runs = 0
  const session = {
    getSnapshot: () => ({
      sessionId: 'session-1',
      openState: 'open',
      removed: false,
      hasMore: true,
      loadingOlder: false
    }),
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    loadThrough: () => {
      runs += 1
      if (runs === 1) return Promise.reject(new Error('transport'))
      throw new Error('synchronous failure')
    }
  }
  const sessions = {
    binding: (id) => (id === 'session-1'
      ? { session, eventSource: { getSnapshot: () => ({ entries: [{ event: { seq: 40 } }] }) } }
      : undefined)
  }
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => runs >= 3), true)
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(runs, 3)
  loader.dispose()
})

test('rebinds when the Session face behind the current id is replaced', async () => {
  const { sessions, state, harness } = createHarness({ startHead: 20, pageSize: 10 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.hasMore === false), true)
  assert.equal(state.pages, 2)

  // A reopened Session mints a new face for the same id; the loader must follow it.
  const replacementListeners = new Set()
  let replacementPages = 0
  state.hasMore = true
  harness.current = {
    session: {
      getSnapshot: () => ({
        sessionId: 'session-1',
        openState: 'open',
        removed: false,
        hasMore: true,
        loadingOlder: false
      }),
      subscribe: (listener) => {
        replacementListeners.add(listener)
        return () => replacementListeners.delete(listener)
      },
      loadOlder: () => {
        replacementPages += 1
        return Promise.resolve()
      }
    },
    eventSource: { getSnapshot: () => ({ entries: [{ event: { seq: 10 } }] }) }
  }
  loader.drive()
  assert.equal(state.sessionUnsubscribes, 1)
  assert.equal(await waitFor(() => replacementPages >= 1), true)
  loader.dispose()
})

test('a fresh enable gives the run its stall budget back', async () => {
  const { sessions, state } = createHarness({ startHead: 40, advance: false })
  const preference = enabledToggle()
  const loader = createAutoLoader({ sessions, preference, documentRef: () => null })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.pages >= 3), true)
  await new Promise((resolve) => {
    setTimeout(resolve, 10)
  })
  assert.equal(state.pages, 3)
  preference.set(false)
  preference.set(true)
  assert.equal(await waitFor(() => state.pages >= 6), true)
  loader.dispose()
})

test('stops reacting once disposed', async () => {
  const { sessions, state } = createHarness({ startHead: 200, pageSize: 10 })
  const loader = createAutoLoader({
    sessions,
    preference: enabledToggle(),
    documentRef: () => null
  })
  loader.start()
  loader.attach('session-1')
  assert.equal(await waitFor(() => state.runs >= 1), true)
  loader.dispose()
  // The run the Controller is already serving plays out — the plugin cannot cancel
  // it — but once it lands the loader starts nothing else.
  assert.equal(await waitFor(() => state.hasMore === false), true)
  const runs = state.runs
  state.hasMore = true
  state.head = 200
  await new Promise((resolve) => {
    setTimeout(resolve, 20)
  })
  assert.equal(state.runs, runs)
  assert.doesNotThrow(() => loader.drive())
  assert.equal(state.runs, runs)
})

// ---------------------------------------------------------------------- mounting

/**
 * Run the bundle's apply against fake client services and a fake document.
 * @returns what the mount created, registered, and disposed.
 */
function mountBundle(target = bundle, options = {}) {
  const created = []
  const effects = []
  const disposers = []
  const registrations = []
  const dictionaryCalls = []
  const injectedSlots = []
  const contributions = []
  const previousDocument = globalThis.document
  globalThis.document = {
    head: { appendChild: (tag) => created.push(tag) },
    createElement: () => ({ dataset: {}, textContent: '' }),
    querySelector: () => null
  }
  const ctx = {
    slots: {
      inject: (key, callback) => {
        injectedSlots.push(key)
        const effect = callback()
        // A generator callback is a nested effect in the real Slot system: each
        // yielded value is one registration's disposer.
        if (effect !== null && typeof effect[Symbol.iterator] === 'function') {
          for (const disposer of effect) {
            if (typeof disposer === 'function') disposers.push(disposer)
          }
        }
        return () => {}
      },
      register: (options, component) => {
        registrations.push({ options, component })
        return () => {}
      }
    },
    sessions: {
      binding: () => undefined
    },
    locale: {
      register: (ns, dicts) => {
        dictionaryCalls.push({ ns, dicts })
        return () => {}
      },
      bind: (ns) => (key) => `${ns}/${key}`,
      subscribe: () => () => {}
    },
    effect: (callback, label) => {
      effects.push(label)
      const disposer = callback()
      const finalDisposer = typeof disposer === 'function' ? disposer : () => {}
      disposers.push(finalDisposer)
      return finalDisposer
    }
  }
  if (!options.withoutContextMenus) {
    ctx.contextMenus = {
      register: (contribution) => {
        contributions.push(contribution)
        return () => {}
      }
    }
  }
  try {
    target.apply(ctx)
  } finally {
    if (previousDocument === undefined) delete globalThis.document
    else globalThis.document = previousDocument
  }
  return { created, effects, disposers, registrations, dictionaryCalls, injectedSlots, contributions }
}

test('exports a client plugin that mounts the loader, the menu action and the preference row', () => {
  assert.deepEqual(bundle.inject, ['slots', 'sessions', 'locale', 'contextMenus'])
  assert.equal(typeof bundle.apply, 'function')
  assert.equal(definition.id, 'dsh-auto-load-history')

  const mounted = mountBundle()
  const { created, effects, disposers, registrations, dictionaryCalls, injectedSlots, contributions } = mounted
  assert.equal(created.length, 1)
  assert.equal(created[0].dataset.plugin, 'dsh-auto-load-history')
  assert.match(created[0].dataset.pluginCss, /^dsh-auto-load-history\//u)
  assert.match(created[0].textContent, /dshalh_row/u)
  assert.equal(dictionaryCalls.length, 1)
  assert.equal(dictionaryCalls[0].ns, 'dsh-auto-load-history')
  for (const key of ['row.title', 'row.description', 'row.switch', 'menu.stop', 'menu.resume']) {
    assert.equal(typeof dictionaryCalls[0].dicts.zh[key], 'string', `zh dictionary lacks ${key}`)
    assert.equal(typeof dictionaryCalls[0].dicts.en[key], 'string', `en dictionary lacks ${key}`)
  }
  assert.deepEqual(effects, [
    'dsh-auto-load-history: styles',
    'dsh-auto-load-history: dictionaries',
    'dsh-auto-load-history: history loader',
    'dsh-auto-load-history: header menu action'
  ])
  assert.deepEqual(injectedSlots, [DRIVER_SLOT, 'contextMenu.icon', 'settings.general.item'])
  // driver + two keyed glyphs + the settings row
  assert.equal(registrations.length, 4)
  const driver = registrations.find((registration) => registration.options.name === DRIVER_SLOT)
  assert.equal(driver.options.id, DRIVER_ID)
  assert.equal(driver.options.order, 0)
  const icons = registrations.filter((registration) => registration.options.name === 'contextMenu.icon')
  assert.deepEqual(icons.map((registration) => registration.options.key), [ICON_KEY_STOP, ICON_KEY_RESUME])
  const row = registrations.find((registration) => registration.options.name === 'settings.general.item')
  assert.equal(row.options.id, 'dsh-auto-load-history')
  assert.equal(row.options.order, 110)
  assert.equal(row.options.locale, 'dsh-auto-load-history')
  const injected = row.options.inject()
  assert.equal(injected.getEnabled(), false, 'a fresh page load starts closed')
  assert.equal(typeof injected.subscribeEnabled, 'function')
  assert.equal(typeof injected.setEnabled, 'function')
  assert.equal(contributions.length, 1)
  for (const disposer of disposers) disposer()
})

test('drives paging from the Session identity the view hands over', () => {
  const { registrations, disposers } = mountBundle()
  const driver = registrations.find((registration) => registration.options.name === DRIVER_SLOT)
  const handles = driver.options.inject()
  assert.equal(typeof handles.attach, 'function')
  assert.equal(typeof handles.detach, 'function')
  reactEffects.length = 0
  assert.equal(driver.component({ sessionId: 'session-9', ...handles }), null)
  assert.equal(reactEffects.length, 1)
  assert.deepEqual(reactEffects[0].deps, ['session-9', handles.attach, handles.detach, handles.startSession])
  assert.doesNotThrow(() => reactEffects[0].cleanup())
  reactEffects.length = 0
  for (const disposer of disposers) disposer()
})

test('renders the preference row as a shipped switch after every shipped row', () => {
  const { registrations, disposers } = mountBundle()
  const row = registrations.find((registration) => registration.options.name === 'settings.general.item')
  // Shipped General rows run from permission (-20) to composer-enter (20); plugin
  // rows must never be interleaved with them.
  assert.ok(row.options.order >= 100, `row order ${String(row.options.order)} is not after every shipped row`)
  const writes = []
  const element = row.component({
    getEnabled: () => true,
    subscribeEnabled: () => () => {},
    setEnabled: (next) => writes.push(next),
    t: (key) => key
  })
  assert.equal(element.props['data-dsh-auto-load-history-row'], '')
  assert.equal(element.children[0].children[0].children[0], 'row.title')
  assert.equal(element.children[0].children[1].children[0], 'row.description')
  // The control is the primitive itself, not a hand-rolled button or a menu.
  assert.equal(element.children[1].type, PRIMITIVES.Switch)
  assert.equal(element.children[1].props.checked, true)
  assert.equal(element.children[1].props.label, 'row.switch')
  element.children[1].props.onChange(false)
  assert.deepEqual(writes, [false])
  const offRow = row.component({
    getEnabled: () => false,
    subscribeEnabled: () => () => {},
    setEnabled: (next) => writes.push(next),
    t: (key) => key
  })
  assert.equal(offRow.children[1].props.checked, false)
  offRow.children[1].props.onChange(true)
  assert.deepEqual(writes, [false, true])
  for (const disposer of disposers) disposer()
})

test('contributes one toggle row to the Session header More launcher', () => {
  const { contributions, disposers } = mountBundle()
  const [contribution] = contributions
  assert.equal(contribution.id, MENU_ID)
  assert.equal(contribution.target, MENU_TARGET, 'the row belongs to the Session header launcher')
  // Shipped `sessionHeader` contributors run 100 (log export) / 200 (session id) /
  // 600 (feedback); a plugin contribution starts at 100 and must not collide.
  assert.ok(contribution.order >= 100, `menu order ${String(contribution.order)} is not after every shipped contributor`)
  assert.equal(contribution.order, 300)
  const actions = contribution.resolve({ sessionId: 'session-9' }, new AbortController().signal)
  assert.equal(actions.length, 1)
  const [action] = actions
  assert.equal(action.id, MENU_ACTION)
  // The row states the action it performs, so the label follows the current state.
  // Closed by default, so the row offers to start the paging.
  assert.equal(action.label, 'dsh-auto-load-history/menu.resume')
  assert.equal(action.icon.key, ICON_KEY_RESUME)
  assert.equal(typeof action.run, 'function')
  action.run()
  const running = contribution.resolve({ sessionId: 'session-9' }, new AbortController().signal)
  assert.equal(running[0].label, 'dsh-auto-load-history/menu.stop')
  assert.equal(running[0].icon.key, ICON_KEY_STOP)
  running[0].run()
  assert.equal(contribution.resolve({ sessionId: 'session-9' }, new AbortController().signal)[0].label, 'dsh-auto-load-history/menu.resume')
  // Re-resolution sources keep the open popup honest: the preference store and locale.
  const sources = contribution.observe({ sessionId: 'session-9' })
  assert.equal(sources.length, 2)
  for (const source of sources) assert.equal(typeof source.subscribe, 'function')
  for (const disposer of disposers) disposer()
})

test('the menu row and the settings row drive one preference', () => {
  const { contributions, registrations, disposers } = mountBundle()
  const row = registrations.find((registration) => registration.options.name === 'settings.general.item').options.inject()
  const [contribution] = contributions
  assert.equal(row.getEnabled(), false)
  contribution.resolve({ sessionId: 'session-9' }, new AbortController().signal)[0].run()
  assert.equal(row.getEnabled(), true, 'the menu row must write the same state the settings row shows')
  row.setEnabled(false)
  assert.equal(contribution.resolve({ sessionId: 'session-9' }, new AbortController().signal)[0].label, 'dsh-auto-load-history/menu.resume')
  for (const disposer of disposers) disposer()
})

test('stays useful when the composition has no context menu or no menu glyphs', () => {
  // No `contextMenus` service (older or reduced composition): the menu contribution
  // is skipped, and the paging plus the settings row keep working.
  const withoutMenu = mountBundle(bundle, { withoutContextMenus: true })
  assert.deepEqual(withoutMenu.contributions, [])
  assert.equal(withoutMenu.injectedSlots.includes('contextMenu.icon'), true)
  assert.deepEqual(withoutMenu.effects, [
    'dsh-auto-load-history: styles',
    'dsh-auto-load-history: dictionaries',
    'dsh-auto-load-history: history loader'
  ])
  assert.ok(withoutMenu.registrations.some((registration) => registration.options.name === 'settings.general.item'))
  for (const disposer of withoutMenu.disposers) disposer()

  // Primitives without those icon names: no keyed glyph is registered, and the row
  // still resolves — without an `icon` field rather than one pointing at nothing.
  const bareBundle = loadBundle(PRIMITIVES_WITHOUT_ICONS)
  const bare = mountBundle(bareBundle)
  assert.equal(bare.injectedSlots.includes('contextMenu.icon'), false)
  assert.equal(bare.registrations.filter((registration) => registration.options.name === 'contextMenu.icon').length, 0)
  const [action] = bare.contributions[0].resolve({ sessionId: 'session-9' }, new AbortController().signal)
  assert.equal(action.icon, undefined)
  assert.equal(action.label, 'dsh-auto-load-history/menu.resume')
  for (const disposer of bare.disposers) disposer()
})
