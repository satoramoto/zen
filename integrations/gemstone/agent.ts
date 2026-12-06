import type { ServerRef } from "@opencode/plugin/gui"
import { notionMcp, notionTool, webURL } from "./model"

export async function notionStatus(server: ServerRef, signal: AbortSignal) {
  const list = await server.client.mcp.list(undefined, { signal })
  return list.data.find((item) => item.name === notionTool)
}

export function enableNotion(server: ServerRef, signal: AbortSignal) {
  return server.client.experimental.mcp.add({
    server: notionTool,
    config: { type: "remote", url: notionMcp },
  }, { signal })
}

async function settledNotion(server: ServerRef, signal: AbortSignal) {
  for (let poll = 0; poll < 12; poll++) {
    const current = await notionStatus(server, signal)
    if (current && current.status.status !== "pending") return current
    await new Promise<void>((resolve) => setTimeout(resolve, 500))
    signal.throwIfAborted()
  }
}

export async function connectNotion(server: ServerRef, open: (url: string) => void, signal: AbortSignal) {
  const api = server.client
  const request = { signal }
  const current = await notionStatus(server, signal)
  if (current?.status.status === "connected") return

  if (!current) {
    await enableNotion(server, signal)
  }

  const entry = await settledNotion(server, signal)
  if (entry?.status.status === "connected") return
  if (entry?.status.status !== "needs_auth") {
    await api.experimental.mcp.connect({ server: notionTool }, request)
  }

  const ready = await settledNotion(server, signal)
  if (ready?.status.status === "connected") return
  const integrationID = ready?.integrationID
  if (!integrationID) throw new Error("Notion authorization is unavailable. Try connecting again.")

  const integration = await api.integration.get({ integrationID }, request)
  const method = integration.data?.methods.find((item) => item.type === "oauth" && !item.form?.length)
  if (method?.type !== "oauth") throw new Error("No supported Notion sign-in method is available.")
  const attempt = (await api.integration.oauth.connect({ integrationID, methodID: method.id }, request)).data
  const authorization = webURL(attempt.url)
  if (authorization?.protocol !== "https:" || attempt.paste) throw new Error("This Notion sign-in method could not be opened.")
  open(authorization.href)

  while (Date.now() < attempt.time.expires) {
    await new Promise<void>((resolve) => setTimeout(resolve, 1_250))
    signal.throwIfAborted()
    const result = await api.integration.oauth.status({ integrationID, attemptID: attempt.attemptID }, request)
    if (result.data.status === "complete") {
      const connected = await settledNotion(server, signal)
      if (connected?.status.status === "connected") return
      throw new Error("Notion authorized the connection. Check its status to finish setup.")
    }
    if (result.data.status === "failed") throw new Error(result.data.message)
    if (result.data.status === "expired") break
  }
  throw new Error("Notion sign-in expired. Connect again when you’re ready.")
}
