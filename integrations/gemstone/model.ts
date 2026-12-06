export const notionHome = "https://app.notion.com/login"
export const storybookHome = "http://127.0.0.1:6022"
export const notionMcp = "https://mcp.notion.com/mcp"
export const notionTool = "zen-notion"

export type Destination = "notion" | "storybook"

export function webURL(input: string) {
  const value = input.trim()
  if (!URL.canParse(value)) return
  const url = new URL(value)
  if (url.username || url.password || !["http:", "https:"].includes(url.protocol)) return
  return url
}

export function notionURL(input: string) {
  const url = webURL(input)
  if (url?.protocol === "https:" && (
    url.hostname === "app.notion.com" ||
      url.hostname === "notion.so" || url.hostname.endsWith(".notion.so") || url.hostname.endsWith(".notion.site")
  )) return url
}

export function notionPage(input: string) {
  const url = notionURL(input)
  const segment = url?.searchParams.get("p") ?? url?.pathname.split("/").filter(Boolean).at(-1)
  const id = segment?.match(/([\da-f]{32}|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/i)?.[1]
  return id ? `https://www.notion.so/${id.replaceAll("-", "").toLowerCase()}` : undefined
}

export function storybookURL(input: string) {
  const url = webURL(input)
  if (url && (url.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return url
}

export function storybookStory(input: string) {
  const url = storybookURL(input)
  const path = url?.searchParams.get("path")
  const story = path?.match(/^\/(?:story|docs)\/([\w-]+)$/)?.[1] ?? url?.searchParams.get("id")
  if (story && /^[\w-]{1,200}$/.test(story)) return story
}

export function promptFor(destination: Destination, url: string, prompt: string) {
  if (destination === "notion") {
    const page = notionPage(url)
    if (page) return `Current Notion page: ${page}\nUse the authorized Notion tools for this page.\n\n${prompt}`
    return
  }
  const story = storybookStory(url)
  if (story) return `Current Storybook story ID: ${story}\nUse this session's checkout. Find the story and its source before making changes.\n\n${prompt}`
}

export type Work<T> =
  | { type: "idle" }
  | { type: "running"; attempt: number }
  | { type: "ready"; value: T }
  | { type: "failed"; message: string }

export type WorkEvent<T> =
  | { type: "start"; attempt: number }
  | { type: "succeed"; attempt: number; value: T }
  | { type: "fail"; attempt: number; message: string }

export function transition<T>(state: Work<T>, event: WorkEvent<T>): Work<T> {
  if (event.type === "start") return state.type === "running" ? state : { type: "running", attempt: event.attempt }
  if (state.type !== "running" || state.attempt !== event.attempt) return state
  return event.type === "succeed" ? { type: "ready", value: event.value } : { type: "failed", message: event.message }
}
