import { Command, Plugin, Store, Style, TitlebarItem } from "@opencode/plugin/gui"
import type { DialogHandle, ServerRef } from "@opencode/plugin/gui"
import { Schema } from "effect"
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack } from "solid-js"
import { createStore, produce } from "solid-js/store"
import { main } from "./main"
import { Preview } from "./contract"
import { connectNotion, enableNotion, notionStatus } from "./agent"
import { notionHome, notionPage, notionTool, promptFor, storybookHome, storybookStory, storybookURL, transition } from "./model"
import type { Destination, Work } from "./model"
import css from "./style.css?inline"

const preferences = Schema.Struct({
  setupDismissed: Schema.Boolean,
  notionAuthorized: Schema.optionalKey(Schema.Boolean),
  destination: Schema.Literals(["notion", "storybook"]),
  storybook: Schema.optionalKey(Schema.Struct({ url: Schema.String, directory: Schema.String })),
  notionSession: Schema.optionalKey(Schema.String),
  storybookSession: Schema.optionalKey(Schema.String),
})

const destinations = [
  { id: "notion", name: "Notion" },
  { id: "storybook", name: "Storybook" },
] as const

export default Plugin.define({
  stores: { settings: Store.global(preferences, { setupDismissed: false, destination: "notion" }) },
  main,
  setup(ctx) {
    if (!ctx.desktop) return
    const desktop = ctx.desktop
    const preview = ctx.main(Preview)
    const settings = ctx.stores.settings
    const [destination, setDestination] = createSignal<Destination>("notion")
    const [setup, setSetup] = createSignal(false)
    type Task = "notion" | "storybook" | "send"
    const [tasks, setTasks] = createStore<Record<Task, Work<boolean | void>>>({
      notion: { type: "idle" },
      storybook: { type: "idle" },
      send: { type: "idle" },
    })
    const [drafts, setDrafts] = createStore({ notion: "", storybook: "" })
    const [directory, setDirectory] = createSignal("")
    const [address, setAddress] = createSignal(storybookHome)
    const [dialog, setDialog] = createSignal<DialogHandle>()
    const server = () => ctx.servers.list().map((id) => ctx.servers.get(id)).find((item) => item?.builtin && item.compatible)
    const notionConnected = () => tasks.notion.type === "ready" && tasks.notion.value
    const configured = () => settings.value?.storybook
    const page = () => preview.state()?.[destination()]
    const location = () => page()?.status === "ready" ? page()?.url : undefined
    const target = () => {
      const url = location()
      if (!url) return
      return destination() === "notion" ? notionPage(url) : storybookStory(url)
    }
    const usable = () => !!target() && (destination() !== "notion" || notionConnected())
    const session = () => destination() === "notion" ? settings.value?.notionSession : settings.value?.storybookSession
    const messages = () => {
      const id = session()
      return id ? server()?.data.session.message.list(id) ?? [] : []
    }
    const latestFailure = () => {
      const last = messages().at(-1)
      return last?.type === "idle" && last.outcome === "failed"
    }
    const running = () => {
      const id = session()
      return !!id && server()?.data.session.status(id) === "running"
    }

    let attempt = 0
    const work = (key: Task, operation: () => Promise<boolean | void>) => {
      if (untrack(() => tasks[key].type) === "running") return
      const start = ++attempt
      setTasks(produce((draft) => {
        draft[key] = transition(draft[key], { type: "start", attempt: start })
      }))
      void Promise.resolve().then(operation).then(
        (value) => {
          if (!ctx.signal.aborted) setTasks(produce((draft) => {
            draft[key] = transition(draft[key], { type: "succeed", attempt: start, value })
          }))
        },
        (error: Error) => {
          if (!ctx.signal.aborted) setTasks(produce((draft) => {
            draft[key] = transition(draft[key], { type: "fail", attempt: start, message: error.message })
          }))
        },
      )
    }

    const signal = (ms = 15_000) => AbortSignal.any([ctx.signal, AbortSignal.timeout(ms)])
    const checkNotion = (local: ServerRef, reconnect = false) => work("notion", async () => {
      const request = signal()
      const current = await notionStatus(local, request)
      if (current || !reconnect) return current?.status.status === "connected"
      await enableNotion(local, request)
      return (await notionStatus(local, request))?.status.status === "connected"
    })
    const authorize = () => {
      const local = server()
      if (!local) return
      work("notion", async () => {
        await connectNotion(local, (url) => void ctx.system.openExternal(url), signal(300_000))
        if ((await notionStatus(local, signal()))?.status.status !== "connected")
          throw new Error("Notion is still connecting. Check the connection in a moment.")
        if (!ctx.signal.aborted) settings.update((draft) => { draft.notionAuthorized = true })
        return true
      })
    }

    const chooseDirectory = async () => {
      const selected = await desktop.pick({ directory: true, title: "Choose the Storybook checkout" })
      if (!ctx.signal.aborted && selected[0]) setDirectory(selected[0])
    }

    const saveStorybook = () => {
      const checkout = directory().trim()
      const url = storybookURL(address())
      if (!url || !checkout) return
      work("storybook", async () => {
        await preview.checkStorybook({ url: url.href, directory: checkout }, { signal: signal() })
        ctx.signal.throwIfAborted()
        settings.update((draft) => {
          if (draft.storybook?.directory !== checkout) delete draft.storybookSession
          draft.storybook = { url: url.href, directory: checkout }
        })
      })
    }

    const show = (next?: Destination) => {
      const previous = settings.value
      const selected = next ?? previous?.destination ?? "notion"
      setDestination(selected)
      if (previous?.destination !== selected) settings.update((draft) => { draft.destination = selected })
      if (dialog()) {
        if (next) setSetup(next === "storybook" && !configured())
        return
      }
      setSetup(!previous?.setupDismissed || (selected === "storybook" && !configured()))
      setAddress(configured()?.url ?? storybookHome)
      setDirectory(configured()?.directory ?? "")
      setDialog(ctx.dialogs.open((handle) => <Workbench handle={handle} />))
    }

    const finishSetup = (enter: boolean) => {
      settings.update((draft) => { draft.setupDismissed = true })
      setSetup(false)
      if (!enter) dialog()?.close()
    }

    createEffect(() => {
      if (settings.ready() && !settings.value?.setupDismissed) untrack(() => show())
    })

    createEffect(() => {
      const local = server()
      if (!local?.connected || !settings.ready()) return
      checkNotion(local, !!settings.value?.notionAuthorized)
      onCleanup(local.data.on("mcp.status.changed", (event) => {
        if (event.data.server === notionTool) checkNotion(local)
      }))
    })

    createEffect(() => {
      const local = server()
      const id = session()
      if (!dialog() || !local?.connected || !id) return
      void local.data.session.message.sync(id).catch(() => undefined)
      const refresh = (event: { data: { sessionID: string } }) => {
        if (event.data.sessionID !== id) return
        void local.data.session.message.sync(id).catch(() => undefined)
      }
      onCleanup(local.data.on("session.execution.succeeded", refresh))
      onCleanup(local.data.on("session.execution.failed", refresh))
    })

    const previewReady = createMemo(() => !!preview.state())
    createEffect(() => {
      if (!dialog() || !previewReady()) return
      const selected = destination()
      const url = selected === "notion" ? notionHome : configured()?.url
      if (!url) return
      void preview.open({ destination: selected, url }, { signal: ctx.signal }).catch((error: Error) => {
        if (!ctx.signal.aborted) ctx.toast.show({ title: "Couldn’t open " + selected, description: error.message, variant: "error" })
      })
    })

    const send = () => {
      const local = server()
      const current = destination()
      const url = location()
      const draft = drafts[current].trim()
      const text = url && draft && promptFor(current, url, draft)
      if (!local?.connected || !usable() || !text || !settings.ready()) return
      const checkout = configured()?.directory
      const key = current === "notion" ? "notionSession" : "storybookSession"
      const existing = settings.value?.[key]
      const request = { signal: signal(30_000) }
      work("send", async () => {
        if (current === "storybook" && !checkout) throw new Error("Connect a Storybook checkout first.")
        const directory = current === "storybook" && checkout ? checkout : (await local.client.location.get(undefined, request)).directory
        const prior = existing
          ? await local.client.session.get({ sessionID: existing }, request).catch((error) => {
              if (error?.status === 404) return
              throw error
            })
          : undefined
        const info = prior?.location.directory === directory ? prior : await local.client.session.create({
          title: current === "notion" ? "Zen · Notion" : "Zen · Storybook",
          location: { directory },
        }, request)
        ctx.signal.throwIfAborted()
        local.data.session.remember(info)
        settings.update((data) => { data[key] = info.id })
        await local.client.session.prompt({ sessionID: info.id, text }, request)
        ctx.signal.throwIfAborted()
        if (drafts[current].trim() === draft) setDrafts(current, "")
      })
    }

    const openSession = () => {
      const id = session()
      const local = server()
      if (!id || !local) return
      dialog()?.close()
      ctx.tabs.open({ server: local.id, id }, { focus: true })
    }

    function Workbench(props: { handle: DialogHandle }) {
      onCleanup(() => setDialog(undefined))
      const previewVisible = () => !setup() && page()?.status === "ready"
      const actOnPreview = (action: "back" | "reload") => {
        void preview[action](destination(), { signal: ctx.signal }).catch((error: Error) => {
          if (!ctx.signal.aborted) ctx.toast.show({ title: "Preview action failed", description: error.message, variant: "error" })
        })
      }
      const title = () => destination() === "notion" ? "Notion" : "Storybook"
      const name = () => page()?.title || title()
      const close = () => setup() && !settings.value?.setupDismissed ? finishSetup(false) : props.handle.close()
      const composerHint = () => {
        if (!server()?.connected) return "Waiting for Gemstone’s local server"
        if (destination() === "notion" && !notionConnected()) return "Connect Notion to make edits from Gemstone"
        if (!target()) return destination() === "notion" ? "Open a Notion page to give the composer context" : "Select a story to give the composer context"
        return target()
      }

      return (
        <ctx.ui.Dialog title="Zen" size="x-large" closable={false}>
          <div class="zen-workbench">
            <nav class="zen-nav" aria-label="Zen workspace">
              <div class="zen-destinations">
                <For each={destinations}>{(item) => (
                  <button type="button" aria-pressed={!setup() && destination() === item.id} onClick={() => {
                    setDestination(item.id)
                    settings.update((draft) => { draft.destination = item.id })
                    setSetup(item.id === "storybook" && !configured())
                  }}>{item.name}</button>
                )}</For>
              </div>
              <div class="zen-actions">
                <button type="button" aria-pressed={setup()} onClick={() => setSetup(!setup())}>Connections</button>
                <button type="button" onClick={close}>Back to Gemstone</button>
              </div>
            </nav>
            <Show when={setup()} fallback={
              <>
                <div class="zen-preview-bar">
                  <button type="button" disabled={!page()?.canGoBack} onClick={() => actOnPreview("back")}>Back</button>
                  <strong>{name()}</strong>
                  <button type="button" disabled={!page()} onClick={() => actOnPreview("reload")}>Reload</button>
                </div>
                <ctx.embeds.View id={page()?.embed} visible={previewVisible()} page={page()?.url} class="zen-preview">
                  <Show when={!previewVisible()}>
                    <div class="zen-preview-status" role="status">
                      {page()?.status === "failed" ? "Couldn’t load this view. Check the connection and reload." : `Opening ${title()}…`}
                    </div>
                  </Show>
                </ctx.embeds.View>
                <section class="zen-composer" aria-label="Gemstone composer">
                  <Show when={messages().length > 0 || running()}>
                    <div class="zen-transcript" data-scrollable role="log" aria-label="Gemstone replies">
                      <For each={messages().slice(-20)}>{(message) => (
                        <Show when={message.type === "assistant" ? message.content.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n") : undefined}>
                          {(reply) => <p>{reply()}</p>}
                        </Show>
                      )}</For>
                      <Show when={latestFailure()}>
                        <p role="alert">This session couldn’t finish. Open the session for details.</p>
                      </Show>
                      <Show when={running()}><p role="status">Gemstone is working…</p></Show>
                    </div>
                  </Show>
                  <div class="zen-composer-head">
                    <span title={composerHint()}>{composerHint()}</span>
                    <Show when={session()}><button type="button" onClick={openSession}>Open session</button></Show>
                    <Show when={destination() === "notion" && !notionConnected()}>
                      <button type="button" onClick={() => setSetup(true)}>Connect Notion</button>
                    </Show>
                  </div>
                  <form onSubmit={(event) => { event.preventDefault(); send() }}>
                    <textarea
                      aria-label="Ask Gemstone"
                      rows={2}
                      value={drafts[destination()]}
                      placeholder="Ask Gemstone…"
                      onInput={(event) => setDrafts(destination(), event.currentTarget.value)}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" || event.shiftKey || event.isComposing) return
                        event.preventDefault()
                        send()
                      }}
                    />
                    <button class="zen-primary" type="submit" disabled={!usable() || !server()?.connected || !drafts[destination()].trim() || tasks.send.type === "running"}>Send</button>
                  </form>
                  <Show when={tasks.send.type === "failed" && tasks.send.message}>{(error) => <p role="alert">{error()}</p>}</Show>
                </section>
              </>
            }>
              <section class="zen-setup" data-scrollable aria-labelledby="zen-setup-title">
                <header>
                  <h1 id="zen-setup-title">Connect your workspace</h1>
                  <p>Bring your project docs and live components into Gemstone. Connect both to work on them from the composer.</p>
                </header>
                <div class="zen-connection">
                  <div class="zen-connection-title"><h2>Notion</h2><span>{notionConnected() ? "Connected" : "Not connected"}</span></div>
                  <p>Authorize Gemstone to work on the Notion pages you choose. Sign in to Notion’s view separately if asked.</p>
                  <div class="zen-actions">
                    <button class="zen-primary" type="button" disabled={tasks.notion.type === "running" || !server()?.connected} onClick={authorize}>
                      {tasks.notion.type === "running" ? "Connecting…" : notionConnected() ? "Check connection" : "Connect Notion"}
                    </button>
                    <button type="button" onClick={() => { setDestination("notion"); setSetup(false) }}>Open Notion</button>
                  </div>
                  <Show when={tasks.notion.type === "failed" && tasks.notion.message}>{(error) => <p role="alert">{error()}</p>}</Show>
                </div>
                <form class="zen-connection" onSubmit={(event) => { event.preventDefault(); saveStorybook() }}>
                  <div class="zen-connection-title"><h2>Storybook</h2><span>{configured() ? "Connected" : "Not connected"}</span></div>
                  <p>Use your running Storybook and choose the checkout Gemstone should edit.</p>
                  <label>Storybook URL <input type="url" value={address()} onInput={(event) => setAddress(event.currentTarget.value)} required /></label>
                  <div>
                    <label for="zen-storybook-checkout">Checkout</label>
                    <div class="zen-folder">
                      <input id="zen-storybook-checkout" value={directory()} onInput={(event) => setDirectory(event.currentTarget.value)} placeholder="Path to a local checkout" required />
                      <button type="button" onClick={() => void chooseDirectory().catch((error: Error) => ctx.toast.show({ title: "Couldn’t choose a folder", description: error.message, variant: "error" }))}>Choose folder</button>
                    </div>
                  </div>
                  <div class="zen-actions">
                    <button class="zen-primary" type="submit" disabled={tasks.storybook.type === "running" || !directory() || !storybookURL(address())}>
                      {tasks.storybook.type === "running" ? "Checking…" : configured() ? "Save connection" : "Connect Storybook"}
                    </button>
                    <Show when={configured()}>
                      <button type="button" onClick={() => {
                        setDestination("storybook")
                        settings.update((draft) => { draft.destination = "storybook" })
                        setSetup(false)
                      }}>Open Storybook</button>
                    </Show>
                  </div>
                  <Show when={tasks.storybook.type === "failed" && tasks.storybook.message}>{(error) => <p role="alert">{error()}. Make sure Storybook is running.</p>}</Show>
                </form>
                <footer>
                  <button type="button" onClick={() => finishSetup(false)}>Set up later</button>
                  <button class="zen-primary" type="button" disabled={!notionConnected() || !configured()} onClick={() => finishSetup(true)}>Open Zen</button>
                </footer>
              </section>
            </Show>
          </div>
        </ctx.ui.Dialog>
      )
    }

    ctx.add(Style, css)
    ctx.add(TitlebarItem, (): TitlebarItem => ({
      id: "zen",
      title: "Open Zen",
      label: "Zen",
      icon: "cube",
      pressed: !!dialog(),
      run: () => show(),
    }))
    ctx.add(Command, { id: "open", title: "Open Zen", run: () => show() })
    for (const item of destinations) {
      ctx.add(Command, { id: item.id, title: "Zen: Open " + item.name, run: () => show(item.id) })
    }
  },
})
