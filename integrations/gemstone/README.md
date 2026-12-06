# Zen in Gemstone

Zen is a desktop GUI plugin. Open it from the Gemstone titlebar or the command palette. On first launch it guides you through connecting Notion and a running Storybook. You can return to Connections later.

## Local development

From the Zen checkout, with the dependencies installed in your Gemstone checkout:

```sh
GEMSTONE_SOURCE=/absolute/path/to/gemstone bun integrations/gemstone/build.mjs
```

Add the integration directory to the local Gemstone server's existing `plugins` array in its global config. Keep existing entries.

```json
{
  "plugins": ["/absolute/path/to/zen/integrations/gemstone"]
}
```

After Gemstone loads the plugin, choose **Open Zen**. Sign in to Notion when the view asks and authorize the separate Notion connection for agent edits. In Storybook setup, choose your checkout and provide its live Storybook URL. For Zen's own Storybook, use the repo's unified launcher and the Storybook address it prints.

Zen keeps one native view for each destination in a window and saves its last location for the next launch. The composer sends to a Gemstone session with the current Notion page or Storybook story attached as context. Storybook sessions run in the selected local checkout. For model settings, tool approvals, and the full transcript, use **Open session**.

Run the focused model checks with `node --test integrations/gemstone/model.check.mjs`.
