import { WebContentsView, type BrowserWindow } from "electron"
import { Schema } from "effect"
import { stat } from "node:fs/promises"
import { isAbsolute } from "node:path"
import type { MainContext, Embed } from "@opencode/plugin/gui/main"
import { Preview, type Page } from "./contract"
import { notionURL, notionHome, storybookURL, webURL, type Destination } from "./model"

type View = {
  native: WebContentsView
  embed: Embed
  home: string
  page: typeof Page.Type
}

export function main(ctx: MainContext) {
  const views = new Map<number, Map<Destination, View>>()
  const restore = ctx.storage.store("preview-locations", {
    schema: Schema.Struct({
      notion: Schema.optionalKey(Schema.String),
      storybook: Schema.optionalKey(Schema.Struct({ home: Schema.String, url: Schema.String })),
    }),
    initial: {},
  })

  const close = (view: View) => {
    view.embed.dispose()
    if (!view.native.webContents.isDestroyed()) view.native.webContents.close()
  }

  ctx.windows.on("close", (window) => {
    views.get(window.id)?.forEach(close)
    views.delete(window.id)
  })
  ctx.onCleanup(() => {
    views.forEach((entries) => entries.forEach(close))
    views.clear()
  })

  const preview = ctx.provide(Preview, {
    state(window) {
      const entries = window === undefined ? undefined : views.get(window)
      const notion = entries?.get("notion")?.page
      const storybook = entries?.get("storybook")?.page
      return { ...(notion && { notion }), ...(storybook && { storybook }) }
    },
    open(input, caller) {
      const home = input.destination === "notion" ? notionURL(input.url) : storybookURL(input.url)
      const window = ctx.windows.get(caller.window)
      if (!home || !window || window.isDestroyed()) throw new Error("The preview address or window is unavailable.")

      const entries = views.get(caller.window) ?? new Map<Destination, View>()
      const existing = entries.get(input.destination)
      if (existing?.home === home.href) return
      if (existing) close(existing)
      views.set(caller.window, entries)

      const native = new WebContentsView({
        webPreferences: {
          partition: `persist:zen-${input.destination}`,
          sandbox: true,
          contextIsolation: true,
          nodeIntegration: false,
        },
      })
      const contents = native.webContents
      contents.session.setPermissionRequestHandler((_contents, _permission, answer) => answer(false))
      contents.session.setPermissionCheckHandler(() => false)
      const embed = ctx.embeds.create(native, window)
      const allowed = (value: string) => input.destination === "notion"
        ? webURL(value)?.protocol === "https:"
        : webURL(value)?.origin === home.origin
      const previous = restore.value
      const saved = input.destination === "notion"
        ? previous.notion
        : previous.storybook?.home === home.href ? previous.storybook.url : undefined
      const url = saved && allowed(saved) ? saved : home.href
      const view: View = {
        native, embed, home: home.href,
        page: { embed: embed.id, url, title: "", status: "loading", canGoBack: false },
      }
      entries.set(input.destination, view)
      embed.show(true)

      const update = (status: typeof Page.Type.status, current = contents.getURL() || view.page.url) => {
        if (contents.isDestroyed() || entries.get(input.destination) !== view) return
        view.page = { ...view.page, status, url: current, title: contents.getTitle(), canGoBack: contents.navigationHistory.canGoBack() }
        if (status === "ready" && (input.destination === "notion" ? notionURL(current) : allowed(current))) {
          // Keep the application location and omit transient login and token parameters.
          const location = new URL(current)
          const query = new URLSearchParams()
          for (const key of input.destination === "storybook" ? ["path", "id", "viewMode", "args", "globals"] : ["p", "v"]) {
            const value = location.searchParams.get(key)
            if (value) query.set(key, value)
          }
          location.search = query.toString()
          location.hash = ""
          if (input.destination === "notion" && location.pathname !== "/login" && restore.value.notion !== location.href)
            restore.update((draft) => { draft.notion = location.href })
          if (input.destination === "storybook" && (restore.value.storybook?.url !== location.href || restore.value.storybook.home !== home.href))
            restore.update((draft) => { draft.storybook = { home: home.href, url: location.href } })
        }
        preview.changed(caller.window)
      }

      contents.on("will-navigate", (event) => {
        if (!allowed(event.url)) event.preventDefault()
      })
      contents.on("will-redirect", (event) => {
        if (event.isMainFrame && !allowed(event.url)) event.preventDefault()
      })
      let auth: BrowserWindow | undefined
      contents.on("did-create-window", (child) => {
        auth = child
        child.once("closed", () => { if (auth === child) auth = undefined })
        child.webContents.setWindowOpenHandler(() => ({ action: "deny" }))
        child.webContents.on("will-navigate", (event) => {
          if (webURL(event.url)?.protocol !== "https:") event.preventDefault()
        })
        child.webContents.on("will-redirect", (event) => {
          if (event.isMainFrame && webURL(event.url)?.protocol !== "https:") event.preventDefault()
        })
        contents.once("destroyed", () => { if (!child.isDestroyed()) child.close() })
      })
      contents.setWindowOpenHandler((details) => {
        if (!allowed(details.url)) return { action: "deny" }
        if (input.destination === "notion" && !notionURL(details.url)) {
          if (auth && !auth.isDestroyed()) {
            auth.focus()
            return { action: "deny" }
          }
          return { action: "allow", overrideBrowserWindowOptions: {
            parent: window,
            webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
          } }
        }

        void contents.loadURL(details.url).catch(() => update("failed", details.url))
        return { action: "deny" }
      })
      contents.on("did-start-loading", () => update("loading"))
      contents.on("did-finish-load", () => update("ready"))
      contents.on("did-navigate-in-page", (_, current, isMainFrame) => {
        if (isMainFrame) update("ready", current)
      })
      contents.on("page-title-updated", () => update(view.page.status))
      contents.on("render-process-gone", () => update("failed"))
      preview.changed(caller.window)
      void contents.loadURL(url).catch(() => update("failed", url))
    },
    back(destination, caller) {
      const history = views.get(caller.window)?.get(destination)?.native.webContents.navigationHistory
      if (history?.canGoBack()) history.goBack()
    },
    async reload(destination, caller) {
      const view = views.get(caller.window)?.get(destination)
      if (!view) return
      const url = view.page.url || (destination === "notion" ? notionHome : view.home)
      await view.native.webContents.loadURL(url).catch(() => {
        view.page = { ...view.page, status: "failed" }
        preview.changed(caller.window)
      })
    },
    async checkStorybook(input, caller) {
      const url = storybookURL(input.url)
      if (!isAbsolute(input.directory) || !(await stat(input.directory).catch(() => undefined))?.isDirectory())
        throw new Error("Choose an existing local checkout folder.")
      if (!url) throw new Error("Enter an HTTPS or local Storybook URL.")
      if (url.pathname.endsWith("/iframe.html") || url.pathname.endsWith("/index.html"))
        url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf("/") + 1)
      if (!url.pathname.endsWith("/")) url.pathname += "/"
      const index = new URL("index.json", url)
      const response = await fetch(index, { signal: AbortSignal.any([caller.signal, AbortSignal.timeout(6_000)]), redirect: "error" })
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json"))
        throw new Error("No Storybook index was found at that address.")
      const indexData: unknown = await response.json()
      if (!indexData || typeof indexData !== "object" || !("entries" in indexData))
        throw new Error("The address did not return a Storybook story index.")
    },
  })
}
