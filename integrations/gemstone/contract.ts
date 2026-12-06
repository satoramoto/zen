import { Ipc } from "@opencode/plugin/gui"
import { Schema } from "effect"

export const Destination = Schema.Literals(["notion", "storybook"])
export const Page = Schema.Struct({
  embed: Schema.String,
  url: Schema.String,
  title: Schema.String,
  status: Schema.Literals(["loading", "ready", "failed"]),
  canGoBack: Schema.Boolean,
})
export const Pages = Schema.Struct({
  notion: Schema.optionalKey(Page),
  storybook: Schema.optionalKey(Page),
})

export const Preview = Ipc.define({
  id: "@satoramoto/zen-gemstone.preview",
  state: Pages,
  methods: {
    open: { input: Schema.Struct({ destination: Destination, url: Schema.String }) },
    back: { input: Destination },
    reload: { input: Destination },
    checkStorybook: { input: Schema.Struct({ url: Schema.String, directory: Schema.String }) },
  },
})
