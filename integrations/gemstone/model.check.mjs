import assert from "node:assert/strict"
import { test } from "node:test"
import { notionPage, promptFor, storybookStory, storybookURL, transition } from "./model.ts"

test("Notion context comes from a page on Notion and excludes view parameters", () => {
  const id = "12345678-1234-1234-abcd-123456789abc"
  const expected = "https://www.notion.so/1234567812341234abcd123456789abc"
  assert.equal(notionPage(`https://www.notion.so/space/Project-notes-${id}?v=other`), expected)
  assert.equal(notionPage(`https://www.notion.so.example.com/${id}`), undefined)
  assert.equal(notionPage(`https://app.notion.com/space/Project-notes-${id}`), expected)
  assert.equal(notionPage("https://app.notion.com/login"), undefined)
  assert.match(promptFor("notion", expected, "Add a note"), /Current Notion page:/)
})

test("Storybook context preserves the selected story without forwarding URL parameters", () => {
  const url = "http://127.0.0.1:6022/?path=/story/core-button--empty&args=name:secret"
  assert.equal(storybookStory(url), "core-button--empty")
  assert.equal(storybookStory("https://storybook.example/iframe.html?id=core-button--dense"), "core-button--dense")
  assert.equal(storybookURL("http://storybook.example/"), undefined)
  assert.equal(storybookURL("https://user:password@storybook.example/"), undefined)
  assert.doesNotMatch(promptFor("storybook", url, "Improve focus"), /secret/)
  assert.equal(promptFor("storybook", "http://localhost:6022", "Edit this"), undefined)
})

test("a late connection result can only update its own attempt", () => {
  const running = transition({ type: "idle" }, { type: "start", attempt: 2 })
  assert.equal(transition(running, { type: "fail", attempt: 1, message: "old" }), running)
  assert.deepEqual(transition(running, { type: "succeed", attempt: 2, value: true }), { type: "ready", value: true })
})
