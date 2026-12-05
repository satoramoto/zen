import type { InstrumentScheme, Palette, Scheme } from '../../contract';
import { MIXFLOW_DEFAULT_SPECTRAL, MIXFLOW_DEFAULT_THEME, MIXFLOW_DARK_SURFACES, mixflowColor, mixflowDeckTones, type MixflowReferenceTheme } from './mixflow-reference';

// Values from each Refero style's colour roles (or yahaha's Push boards, or yahaha's old desk UI).
// Anything the source doesn't define is marked "added". None of the Refero styles defines a
// second mode, so each missing mode is derived from the source's own colours.
// In every scheme, every meaning-bearing colour (five categorical hues, success, warning, danger, both
// roles, accent, selected) stays at least 0.12 OKLab from every other; library.test.tsx holds it.
// Where a source colour had to give way, its comment says which pair forced it.

export const push: Palette = {
  id: 'push',
  label: 'yahaha Push',
  dark: {
    surface: ['#000000', '#141414', '#161616', '#262626'],
    text: ['#ffffff', '#d6d6d6', '#8c8c8c', '#4d4d4d'],
    border: '#262626',
    borderStrong: '#4d4d4d',
    action: '#ffffff',
    actionText: '#000000',
    selected: '#ffffff',
    selectedText: '#000000',
    accent: '#a58cff',
    success: '#5fdc4a', // added: the boards' green #4fd66a, yellowed off Left's teal
    warning: '#ffd60a', // added: the boards' orange #ff9a2e was Right 3's hue; a yellow
    danger: '#e5534b',
    successText: '#000000', // the boards' --on-ink
    warningText: '#000000', // the boards' --on-ink
    dangerText: '#000000', // the boards' --solid-ink
    hues: ['#3b8eff', '#ff4f9e', '#ff9a2e', '#16c7a6', '#bd39ec'], // the fifth added: a violet, between the accent and Right 2's pink
    onHue: '#000000',
    roles: [
      '#f57aff', // added: a magenta, clear of the violet accent and Right 2's pink
      '#3ff4ff', // the boards' --transport (cyan-400)
    ],
    roleText: ['#000000', '#000000'],
    bloom: '6px',
    keys: {
      white: '#ababab', // added: the redesign's light faces (the boards' were dark grey)
      black: '#141414', // added
    },
  },
  light: {
    surface: ['#f2f1ee', '#e2e1dd', '#e4e3df', '#d3d2ce'],
    text: ['#111111', '#2b2b2b', '#6e6e6e', '#b0afab'],
    border: '#d3d2ce',
    borderStrong: '#b0afab',
    action: '#111111',
    actionText: '#ffffff',
    selected: '#111111',
    selectedText: '#ffffff',
    accent: '#742fd3', // added: the boards' #5b3fd6, turned purpler off Right 1's blue
    success: '#1a7316', // added: the boards' #1c8040, deepened and yellowed off Left's teal
    warning: '#c29a00', // added: the boards' orange #c85f00 was Right 3's hue; an ochre
    danger: '#ac1b18', // added: the boards' #b8322c, reddened off Right 3's orange and Right 2's rose
    successText: '#ffffff', // the boards' --on-ink
    warningText: '#000000', // added: black on the ochre (7.9:1)
    dangerText: '#ffffff', // the boards' --on-ink
    hues: ['#1257d6', '#d0186f', '#c85f00', '#008f78', '#a377c3'], // the fifth added: the dark violet, softened off the purple accent
    onHue: '#ffffff',
    roles: [
      '#932180', // added: a plum magenta, clear of the accent and Right 2's rose
      '#005b6b', // added: the boards' cyan-800 #004c70, turned cyan off Right 1's blue
    ],
    roleText: ['#ffffff', '#ffffff'],
    bloom: '0px',
    keys: {
      white: '#f9f8f6', // added
      black: '#1f1f1d', // added
    },
  },
};

export const elektron: Palette = {
  id: 'elektron',
  label: 'Elektron',
  dark: {
    surface: ['#000000', '#151515', '#222222', '#333337'],
    text: ['#ffffff', '#eeeef2', '#b4b4b8', '#6a6a6a'],
    border: '#222222',
    borderStrong: '#333337',
    action: '#eeeef2',
    actionText: '#151515',
    selected: '#eeeef2',
    selectedText: '#151515',
    accent: '#ffcc00',
    success: '#3ddc84', // added
    warning: '#ff8c1a', // added: amber deepened to orange; the amber itself is the accent
    danger: '#ff4d4d', // added
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added
    // Approximated from the style's imagery notes; Left is an added lime, off the amber accent.
    hues: ['#00d1ff', '#3d6bff', '#ff3dbb', '#aaff1b', '#c645f7'], // the fifth added: a violet, off the violet role
    onHue: '#000000',
    roles: [
      '#b48cff', // added
      '#0a9e9e', // added: a teal; the orange it wore is now the warning
    ],
    roleText: ['#000000', '#000000'], // added
    bloom: '0px',
    keys: {
      white: '#ababab', // added
      black: '#141414', // added
    },
  },
  // Added: Elektron is dark only. Its own greys, turned over: the off-white text becomes the
  // ground and the control-panel black the ink.
  light: {
    surface: ['#eeeef2', '#ffffff', '#e2e2e6', '#d4d4d8'], // added: Off White Text ground, then white; the last two added steps
    text: ['#000000', '#151515', '#56565a', '#8a8a8e'], // added: Absolute Zero and Control Panel Black; muted and faint added
    border: '#d4d4d8', // added
    borderStrong: '#b4b4b8', // added: Input Text Gray
    action: '#151515', // added: the dark CTA turned over
    actionText: '#eeeef2', // added
    selected: '#151515', // added
    selectedText: '#eeeef2', // added
    accent: '#c29200', // added: the Amber Indicator deepened to read on a light ground
    success: '#017f3b', // added: the dark green deepened, off Left's lime and the teal role
    warning: '#ea5e02', // added: the dark orange deepened, reddened off the amber accent
    danger: '#cd192a', // added: the dark red deepened
    successText: '#ffffff', // added
    warningText: '#000000', // added
    dangerText: '#ffffff', // added
    hues: ['#0090b8', '#2b52e0', '#d4179c', '#679e01', '#b47ac1'], // added: the dark hues deepened for a light ground; the violet softened off the violet role
    onHue: '#ffffff', // added
    roles: [
      '#8547d4', // added: the dark violet deepened, purpler off Right 2's blue
      '#026772', // added: the dark teal deepened
    ],
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px',
    keys: {
      white: '#f8f8fa', // added
      black: '#151515', // added: Control Panel Black
    },
  },
};

export const ableton: Palette = {
  id: 'ableton',
  label: 'Ableton',
  light: {
    surface: ['#ffffff', '#ffffff', '#eeeeee', '#e0e0e0'],
    text: ['#000000', '#000000', '#555555', '#999999'], // muted and faint added
    border: '#eeeeee',
    borderStrong: '#000000',
    action: '#0000ff',
    actionText: '#ffffff',
    selected: '#000000',
    selectedText: '#ffffff',
    accent: '#0000ff',
    success: '#00875a', // added
    warning: '#b36b00', // added
    danger: '#d4002a', // added
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#ffffff', // added
    hues: ['#ff8389', '#00d2be', '#8a8aff', '#ffb347', '#f529b5'], // last three added; the fifth a magenta
    onHue: '#000000',
    roles: [
      '#7a3cc8', // added
      '#004c70', // added: a deep petrol blue (Push's cyan-800), clear of the success green
    ],
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px',
    keys: {
      white: '#fcfcfc', // added
      black: '#1f1f1f', // added
    },
  },
  // The dark scheme is Live 12 itself (its default dark theme, from a screenshot): a near-black
  // desktop, grey views standing on it, pale grey print, an orange lamp for whatever is on, and a
  // slate-blue selection. The site (the light scheme) has no dark of its own.
  dark: {
    surface: ['#1c1c1c', '#363636', '#404040', '#4c4c4c'], // added: the desktop; a view; a track; a header
    text: ['#e6e6e6', '#c9c9c9', '#9a9a9a', '#757575'], // Live's pale grey print; muted and faint added
    border: '#2a2a2a', // added: the seams between cells
    borderStrong: '#8c8c8c', // added: the pale outline around the view in focus
    action: '#ffad56', // added: Live's orange: a toggle that is on
    actionText: '#000000',
    selected: '#5b7684', // added: the browser's slate-blue selection
    selectedText: '#ffffff',
    accent: '#ffad56', // added: the same orange, for focus and carets
    success: '#36b958', // added: a green, off Right 2's teal
    warning: '#ffe630', // added: a yellow, off Left's apricot
    danger: '#ff3254', // added: the light red brightened
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added
    hues: ['#ff8389', '#00d2be', '#8a8aff', '#7ec1ff', '#f529b5'], // Melody Red, Synth Teal; last three added (the fourth a sky blue, clear of Live's orange lamp)
    onHue: '#000000',
    roles: [
      '#db77ff', // added: the light plum lightened, off Left's lavender
      '#018fd2', // added: the light petrol blue lightened
    ],
    roleText: ['#000000', '#000000'], // added
    bloom: '0px', // added: Ableton stays flat
    keys: {
      white: '#eeeeee', // added: Studio Gray
      black: '#1a1a1a', // added
    },
  },
};

export const linear: Palette = {
  id: 'linear',
  label: 'Linear',
  dark: {
    surface: ['#08090a', '#0f1011', '#161718', '#23252a'],
    text: ['#f7f8f8', '#d0d6e0', '#8a8f98', '#62666d'],
    border: '#23252a',
    borderStrong: '#383b3f',
    action: '#e4f222',
    actionText: '#08090a',
    selected: '#23252a',
    selectedText: '#f7f8f8',
    accent: '#5e6ad2',
    success: '#86e08a', // added: Linear's green #27a644 is Right 2's hue; a lighter green
    warning: '#f4c430',
    danger: '#eb5757',
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added
    // Right 1 was the indigo accent: now an added pale blue. Left is Linear's purple label
    // colour, off the indigo.
    hues: ['#99bfff', '#27a644', '#02b8cc', '#bb87fc', '#d427cd'], // the fifth added: a magenta, off the pink role and Left's purple
    onHue: '#08090a',
    roles: [
      '#ff7ad9', // added: lime is the action's alone
      '#ff8a3d', // added
    ],
    roleText: ['#000000', '#000000'], // added
    bloom: '0px',
    keys: {
      white: '#b5b6b7', // added
      black: '#151516', // added
    },
  },
  // Added: Linear is dark only. Porcelain becomes the ground, Pitch Black the ink, Alabaster the
  // rules; the Neon Lime action and Aether Blue accent stay.
  light: {
    surface: ['#f7f8f8', '#ffffff', '#efeff0', '#e5e5e6'], // added: Porcelain, white, an added step, Alabaster
    text: ['#08090a', '#23252a', '#62666d', '#8a8f98'], // added: Pitch Black, Charcoal Grey, Fog Grey, Storm Cloud
    border: '#e5e5e6', // added: Alabaster
    borderStrong: '#d0d6e0', // added: Light Steel
    action: '#e4f222', // Neon Lime
    actionText: '#08090a',
    selected: '#e5e5e6', // added: the dark selection's raised grey, turned over
    selectedText: '#08090a', // added
    accent: '#5e6ad2', // Aether Blue
    success: '#007c13', // added: Forest Green #008d2c, deepened off Right 2's Emerald
    warning: '#a79600', // added: the dark yellow deepened, greened off the orange role
    danger: '#d9263a', // added: Warning Red deepened for white ink, off the orange role
    successText: '#ffffff', // added
    warningText: '#000000', // added
    dangerText: '#ffffff', // added
    // Right 1 an added azure, off the Aether Blue accent; Right 2 Emerald; Right 3 Cyan Spark
    // deepened; Left Amethyst, pushed purpler off the accent.
    hues: ['#009af9', '#27a644', '#0293a3', '#9f51ff', '#bf7ab9'], // the fifth added: the dark magenta softened off the pink role
    onHue: '#ffffff', // added
    roles: [
      '#d02e9e', // added: the dark pink deepened
      '#da6b0b', // added: the dark orange deepened
    ],
    roleText: ['#ffffff', '#000000'], // added
    bloom: '0px',
    keys: {
      white: '#ffffff', // added
      black: '#23252a', // added: Charcoal Grey
    },
  },
};

// Classic: yahaha's pre-minimalism desk UI (app/src/app.css): anodised graphite in dark,
// brushed aluminium in light, glass displays and lit pads.
export const classic: Palette = {
  id: 'classic',
  label: 'yahaha Classic',
  dark: {
    surface: ['#131519', '#23272d', '#30353c', '#3b4048'], // --bg, --chassis-lo (--panel), --raised-lo, --chassis-hi
    text: ['#ece8df', '#9aa2ad', '#8a929d', '#555c66'], // --ink, --engrave, --muted, --line-strong
    border: '#3a4048', // --line
    borderStrong: '#555c66', // --line-strong
    action: '#f3b843', // --accent
    actionText: '#1b1400', // --accent-ink
    selected: '#ece8df', // --ink: the chosen tab's lit face
    selectedText: '#131519', // --bg
    accent: '#f3b843', // --accent
    success: '#02c31e', // the lit pads' green; the meter's #3fd67a was Right 3's hue
    warning: '#ffeb44', // the meter's yellow #ffd23f, lightened off the amber accent
    danger: '#fe4e66', // --danger #ff7a6b, reddened off Left's orange
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added
    // --part-r1, --part-r2, --part-r3; Left is --part-left #ff9f4f, deepened off the amber accent.
    hues: ['#4cc2ff', '#b98cff', '#5fdc92', '#fd7d00', '#4b8efe'], // the fifth added: a royal blue, deeper than Right 1's sky
    onHue: '#131519', // added: --bg
    roles: [
      '#ff6bd0', // the mixer's part-colour pink (parts.ts)
      '#08b7aa', // the mixer's part-colour teal #3fd6c6 (parts.ts), deepened off Right 1 and Right 3
    ],
    roleText: ['#000000', '#000000'], // added
    bloom: '6px', // the lit pads' glow
    keys: {
      white: '#d9d6cf', // --key-white
      black: '#0b0c0e', // --key-black
    },
  },
  light: {
    surface: ['#c9ced4', '#cfd4d9', '#dde1e5', '#eef0f2'], // --bg, --chassis-lo (--panel), --raised-lo, --chassis-hi
    text: ['#1a1f26', '#4e5864', '#5a6470', '#8d96a0'], // --ink, --engrave, --muted, --line-strong
    border: '#b4bbc3', // --line
    borderStrong: '#8d96a0', // --line-strong
    action: '#8f5b00', // added: --accent #a86b00 deepened; its --accent-ink was 4.2:1 on it
    actionText: '#fff8e6', // --accent-ink
    selected: '#1a1f26', // --ink
    selectedText: '#eef0f2', // --chassis-hi
    accent: '#a86b00', // --accent
    success: '#0b6b1a', // added: the lit pads' green deepened, off Right 3
    warning: '#c9a000', // added: the meter's yellow deepened
    danger: '#b3261e', // --danger
    successText: '#ffffff', // added
    warningText: '#000000', // added
    dangerText: '#ffffff', // added
    // --part-r1, --part-r2, --part-r3; Left is --part-left #e0701a, reddened off the amber accent.
    hues: ['#0a8fd6', '#8750e0', '#1f9e55', '#ed6f1c', '#1d4efc'], // the fifth added: the dark royal blue deepened
    onHue: '#ffffff', // added
    roles: [
      '#c0309a', // added: the dark pink deepened
      '#008082', // added: the dark teal deepened
    ],
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px',
    keys: {
      white: '#fbfaf7', // --key-white (light)
      black: '#0b0c0e', // --key-black
    },
  },
};

// Frost: visual[flow] 1.0 (openflowfm/visuals). The window is transparent over macOS's HUD frost,
// so the surfaces are home.css's faint tints over it, not colours; the ink and roles come from
// the widgets' palette (@openflow/widgets palette.css, theme.ts "Current favorite"). Its stem
// pastels sit too close to one another and to the neutral primary for the 0.12 rule, so each is
// pushed in chroma along its own hue; the comments say which.
export const frost: Palette = {
  id: 'frost',
  label: 'visual[flow] Frost',
  dark: {
    // home.css: the window, the now playing panel (a faint step), raised, a field or pressed key.
    // Pushed toward Liquid Glass with more contrast (Figma zen collection, Frost dark): a deeper
    // window tint so type sits on a steadier ground, and brighter sheets so raised areas read.
    surface: ['rgba(18, 18, 22, 0.28)', 'rgba(255, 255, 255, 0.06)', 'rgba(255, 255, 255, 0.075)', 'rgba(255, 255, 255, 0.14)'],
    // Figma Frost dark: each ink a step brighter than home.css, so captions clear 4.5:1 over a light HUD
    text: ['#f5f5f7', '#c9c9d1', '#9d9da8', '#696974'],
    border: 'rgba(255, 255, 255, 0.1)', // home.css --glass-edge, a step firmer: near borderless, a hint not a line
    borderStrong: '#5a5a64', // --focus, a step firmer
    action: '#ececed', // Figma Frost dark: the primary is the ink itself, a white key under glass
    actionText: '#0a0a0b', // --bg
    selected: '#ececed', // added: --fg, the chosen row's ink, as a solid block
    selectedText: '#0a0a0b', // --bg
    accent: '#b3b6bc', // --primary: home.css --line-active, the active control's underline
    success: '#51cd85', // --signal hsl(145 55% 56%): measured output stays green (home.css --playing is green)
    warning: '#f0b23c', // --caution
    danger: '#e0483f', // added: --danger #d4544f, reddened off Left's rose
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added: 5.2:1
    // Stems drums, bass, other, vocals (theme.ts), each more saturated along its hue, off the
    // neutral primary and off each other: #61b9d6, #888fdd, #bc83d8, #da7ca3.
    hues: ['#36b8ec', '#7c86ff', '#c86ef0', '#f2659f', '#d900af'], // the fifth added: a magenta, between other and vocals
    onHue: '#000000', // added
    roles: [
      '#c6e34a', // the left decks' green hsl(123 51% 62%), yellowed off the signal green
      '#3ff4ff', // the right decks' cyan hsl(192 87% 62%), brightened off Right 1 (drums)
    ],
    roleText: ['#000000', '#000000'], // added
    bloom: '0px', // nothing glows: lines are the selection, focus and playing marks only
    keys: {
      white: '#ffffff', // tile.css: titles over a preview are pure white
      black: '#111113', // --panel
    },
  },
  // Added: visual[flow] is dark only (the HUD material is dark). Its tints turned to white over a
  // light frost, its inks turned over, each role deepened along its hue for white ink.
  light: {
    // Figma Frost light: a milky window and sheets nearly opaque, so ink holds on any wallpaper
    surface: ['rgba(246, 246, 248, 0.36)', 'rgba(255, 255, 255, 0.45)', 'rgba(255, 255, 255, 0.7)', 'rgba(255, 255, 255, 0.95)'],
    text: ['#0d0d10', '#34343b', '#55555e', '#8a8a94'], // Figma Frost light: each ink a step deeper
    border: 'rgba(0, 0, 0, 0.1)', // added
    borderStrong: '#a4a4ac', // added
    action: '#141416', // Figma Frost light: the primary is the ink, as in the dark
    actionText: '#ffffff', // added
    selected: '#141416', // added
    selectedText: '#f4f4f5', // added
    accent: '#55595f', // added: --primary deepened
    success: '#0b7a3a', // added: --signal deepened
    warning: '#a86400', // added: --caution deepened for white ink
    danger: '#c42a22', // added: --danger deepened
    successText: '#ffffff', // added
    warningText: '#ffffff', // added: 4.7:1
    dangerText: '#ffffff', // added
    hues: ['#0080d0', '#5a48f0', '#a43fd0', '#d0187f', '#893271'], // added: the dark stems deepened; the fifth a plum
    onHue: '#ffffff', // added
    roles: [
      '#6f9a00', // added: the left decks' green deepened
      '#00a6b8', // added: the right decks' cyan deepened
    ],
    roleText: ['#000000', '#000000'], // added: 6.3:1 and 7.2:1
    bloom: '0px',
    keys: {
      white: '#fbfbfc', // added
      black: '#18181a', // stage.css --surface-corner
    },
  },
};

// Claude Code: the instrument inspector awesome-claude's mods draw in the Claude Code pane (its kit,
// now zen's src/harness/claude-code/kit). The desktop draws one value per meaning on its light and
// dark panes alike, so both modes carry the same states and accent; the surfaces and inks are the
// pane's. docs/harness-claude-code.md says how the harness maps a palette onto the pane. The kit's
// purple (merged), cyan, slate (quantity) and orchid sit closer to its blue than the 0.12 rule
// allows, as the kit means them as shades of one family; they are the harness's tuning for this
// palette (src/harness/claude-code/skins.ts), not roles here. The hues and roles below are added,
// clear of the states and of each other, for zen's own components.
export const claudeCode: Palette = {
  id: 'claude-code',
  label: 'Claude Code',
  dark: {
    surface: ['#1f1f1e', '#262625', '#2c2c2b', '#333332'], // the dark pane, then added steps
    text: ['#ececec', '#b9b9b6', '#8a8a87', '#62625f'], // the pane's ink, then the kit's GRAY light, mid, dark
    border: '#2c2c2b', // added
    borderStrong: '#62625f', // added
    action: '#ececec', // added
    actionText: '#1f1f1e', // added
    selected: '#ececec', // added
    selectedText: '#1f1f1e', // added
    accent: '#6c8ef5', // the kit's blue: live or in progress
    success: '#5bc08a', // the kit's green: finished well
    warning: '#e3a33b', // the kit's amber: close to a limit
    danger: '#e5636f', // the kit's red: failed
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added: 6.4:1
    hues: ['#c58ad6', '#2fd0f0', '#d6d65c', '#b0613a', '#ee2dc1'], // the kit's orchid, then added (the fifth a magenta)
    onHue: '#000000', // added
    roles: ['#a35ff0', '#3a5fd0'], // added
    roleText: ['#000000', '#ffffff'], // added: 5.4:1 and 5.6:1
    bloom: '0px',
    keys: { white: '#ececec', black: '#1f1f1e' }, // added
  },
  light: {
    surface: ['#fbfbfa', '#f3f3f1', '#ececea', '#e4e4e1'], // the light pane, then added steps
    text: ['#1d1d1f', '#3c3c3e', '#6e6e6b', '#9a9a96'], // the pane's ink, then added
    border: '#e4e4e1', // added
    borderStrong: '#9a9a96', // added
    action: '#1d1d1f', // added
    actionText: '#fbfbfa', // added
    selected: '#1d1d1f', // added
    selectedText: '#fbfbfa', // added
    accent: '#6c8ef5', // as dark: the desktop draws one value on both panes
    success: '#5bc08a',
    warning: '#e3a33b',
    danger: '#e5636f',
    successText: '#000000',
    warningText: '#000000',
    dangerText: '#000000',
    hues: ['#c58ad6', '#2fd0f0', '#d6d65c', '#b0613a', '#ee2dc1'], // added: the fifth as dark
    onHue: '#000000',
    roles: ['#a35ff0', '#3a5fd0'],
    roleText: ['#000000', '#ffffff'],
    bloom: '0px',
    keys: { white: '#fbfbfa', black: '#1d1d1f' }, // added
  },
};

// Big Red: a red stage-keyboard panel (ryangavin/big-red-synth). Dark mode is the panel itself: a
// saturated red chassis printed in cream, rubber keys, lit LEDs and a black OLED. The photo gives
// the chassis, the print, the red and lime-green LEDs and the keys; everything else is added. On a
// red ground the red LED and a red danger can't both hold the 0.12 rule, so danger leans
// crimson-magenta; the accent and role 2 already take the two whites, so the hues swap white for a
// pink LED; and success takes the photo's lime, so hue 1 is a mint LED in dark and, where no green
// stays 0.12 clear of the deepened lime, a blue LED in light.
export const bigRed: Palette = {
  id: 'big-red',
  label: 'Big Red',
  dark: {
    // the red chassis (oklch 0.49 0.19 22), then added steps lifted a touch each
    surface: ['#b5112c', '#b9142f', '#be1832', '#c41c36'],
    // the cream panel print (6.2:1 on the ground), then added paler steps, each AA on every surface; the last a faint mark
    text: ['#fff6e8', '#fdeadf', '#f9dfd4', '#e9a39b'],
    border: '#650d17', // added: a dark red hairline
    borderStrong: '#4c060e', // added
    action: '#f3ead8', // added: a cream key
    actionText: '#2a0d10', // added
    selected: '#ff5549', // the lit red LED
    selectedText: '#1a0608', // added
    accent: '#fff0d7', // added: a warm white lamp
    success: '#9bff3a', // the lit lime-green LED
    warning: '#ffce32', // added: an amber LED
    danger: '#f00580', // added: a bright crimson, pinked off the red LED
    successText: '#0d1a0f', // added
    warningText: '#1a1006', // added
    dangerText: '#14040a', // added
    hues: ['#06da7e', '#ff9b52', '#10e7e7', '#bd96fe', '#fea4cc'], // added: mint, orange, cyan, violet and pink LEDs
    onHue: '#1a0a0c', // added
    roles: [
      '#4a98ff', // added: a cool blue LED
      '#badbfe', // added: an ice-white LED, cooler than the accent
    ],
    roleText: ['#0a1020', '#1a0a0c'], // added
    bloom: '6px', // added: the lamps glow
    keys: {
      white: '#f3ead8', // the cream keys
      black: '#141212', // the charcoal keys
    },
  },
  // Added: the same panel on a paler, less saturated red, printed dark.
  light: {
    surface: ['#e8acaa', '#ecb9b6', '#f3c4c1', '#f7d0cd'], // added
    text: ['#2e1010', '#4d2525', '#5e3534', '#96615f'], // added: AA on every surface but the faint last
    border: '#b6706e', // added
    borderStrong: '#944a49', // added
    action: '#f6efe2', // added: the cream key
    actionText: '#2e1010', // added
    selected: '#c51f1c', // added: the red LED deepened
    selectedText: '#ffffff', // added
    accent: '#513217', // added: a dark warm brown, for carets and focus on a pale ground
    success: '#3b7000', // added: the lime LED deepened, 3.1:1 on every surface
    // added: a deep umber-ochre, 3.6:1 on every surface; no ink can be AA on a fill dark enough for 3:1 on
    // these pale grounds, so its ink is white, and a more saturated amber falls within 0.12 of the orange hue
    warning: '#6e5542',
    danger: '#8f0246', // added
    successText: '#ffffff', // added
    warningText: '#ffffff', // added
    dangerText: '#ffffff', // added
    hues: ['#0a10f0', '#a86003', '#097689', '#7541b8', '#b33f98'], // added: the dark LEDs deepened; hue 1 a blue LED
    onHue: '#ffffff', // added
    roles: [
      '#1957bb', // added
      '#184568', // added: the ice LED as a deep steel blue, 5.2:1 on every surface
    ],
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px', // added
    keys: {
      white: '#fbf6ec', // added
      black: '#141212', // added
    },
  },
};

/** The original six sources and four deck-family shades, kept independent of Zen's five generic
 * hues. Their neighbouring pastels are intentional source data, not a separation-rule redesign. */
export function mixflowInstrument(theme: MixflowReferenceTheme): InstrumentScheme {
  const s = { ...MIXFLOW_DARK_SURFACES, ...theme.surfaces }, c = theme.colors;
  const spectral = theme.spectral ?? MIXFLOW_DEFAULT_SPECTRAL;
  return {
    sources: [c.drums, c.bass, c.other, c.vocals, c.guitar, c.piano].map(mixflowColor) as unknown as InstrumentScheme['sources'],
    decks: mixflowDeckTones(theme).map(mixflowColor) as unknown as InstrumentScheme['decks'],
    spectral: [spectral.colors.low, spectral.colors.mid, spectral.colors.high].map(mixflowColor) as unknown as InstrumentScheme['spectral'],
    waveformBase: s.waveformBase, signal: mixflowColor(c.signal), positive: s.success, negative: s.danger,
    info: s.info, preview: s.preview, idle: s.idle, focus: s.focus, highlight: '#ffffff',
    borderQuiet: s.borderQuiet, borderControl: s.borderControl,
    surface: {
      rail: s.rail, selected: s.selected, control: s.control, stats: s.stats, cell: s.cell,
      cellMuted: s.cellMuted, sunken: s.sunken, band: s.band, laneHead: s.laneHead,
      outside: s.outside.slice(0, 7), manual: s.manual,
    },
  };
}
const mixflowSurfaces = MIXFLOW_DARK_SURFACES;
export const mixflow: Palette = {
  id: 'mixflow', label: 'mix[flow] (Current favorite)',
  dark: {
    // Added: generic Zen meaning colours retain Frost's separation-safe roles. Music's original
    // source families and state inks live in instrument, never repainted to satisfy that rule.
    ...frost.dark,
    surface: [mixflowSurfaces.background, mixflowSurfaces.panel, mixflowSurfaces.control, mixflowSurfaces.selected],
    text: [mixflowSurfaces.text, mixflowSurfaces.ui, mixflowSurfaces.detail, mixflowSurfaces.caption],
    border: mixflowSurfaces.border, borderStrong: mixflowSurfaces.focus,
    action: mixflowColor(MIXFLOW_DEFAULT_THEME.colors.primary),
    actionText: '#000000',
    instrument: mixflowInstrument(MIXFLOW_DEFAULT_THEME),
  },
  // added: the reference is dark-only. A light mode turns its neutral surfaces over, deepens
  // each source along its own hue, and keeps the editor free to change either mode separately.
  light: {
    ...frost.light,
    surface: ['#f4f4f5', '#ebebed', '#e3e3e6', '#d9d9de'],
    text: ['#141416', '#3a3a41', '#606068', '#8b8b93'],
    border: '#ccccd2', borderStrong: '#8b8b93',
    instrument: {
      sources: ['#227f9e', '#535db1', '#9251b2', '#b94a78', '#a76639', '#737d32'], // added
      decks: ['#388c3e', '#498c38', '#1685a2', '#1698a2'], // added
      spectral: ['#a52b2b', '#2b842b', '#3535ab'], // added
      waveformBase: '#747b86', signal: '#0b7a3a', positive: '#24866e', negative: '#bd3933', // added
      info: '#277da8', preview: '#8956ad', idle: '#b1b1ba', focus: '#777782', highlight: '#141416', // added
      borderQuiet: '#d4d4da', borderControl: '#c5c5cc', // added
      surface: { // added
        rail: '#eeeef0', selected: '#d9d9de', control: '#e3e3e6', stats: '#e9e9ec', cell: '#dedee3',
        cellMuted: '#e7e7eb', sunken: '#eeeef0', band: '#f0f0f2', laneHead: '#dedee5', outside: '#e6e6ea', manual: '#e1e1e6',
      },
    },
  },
};


// Textbook console (Refero style 1e85631f, midjourney.com, "deep-ocean bioluminescent terminal"):
// a violet-black void, never pure black; mist text; one portal blue for links; a closed triad of
// specimen tints (green, amber, red) for state. Light mode is added: the same inks turned over.
export const console: Palette = {
  id: 'console',
  label: 'Textbook console',
  dark: {
    surface: ['#06051d', '#0b0a26', '#0f1c36', '#1d293d'], // Cosmic Void, a step, Abyssal Blue, Steel Navy
    text: ['#ffffff', '#cad5e2', '#8b94a8', '#5c6478'], // Ghost White, Mist, two added steps
    border: '#1b2340', // added: Fog at low opacity, flattened
    borderStrong: '#314062', // Deep Slate
    action: '#00bc7d', // Specimen Green: the thing you act on
    actionText: '#06051d',
    selected: '#1d293d', // Steel Navy
    selectedText: '#ffffff',
    accent: '#63b3ed', // Portal Blue: links and the thing in hand
    success: '#00bc7d', // Specimen Green
    warning: '#f0b100', // Warning Amber
    danger: '#ff2056', // Fault Red
    successText: '#06051d',
    warningText: '#06051d',
    dangerText: '#06051d',
    // added: the five categorical hues, off the blue accent and the state triad
    hues: ['#fde68a', '#c084fc', '#5eead4', '#fda4af', '#a3e635'],
    onHue: '#06051d',
    roles: ['#f97316', '#e2e8f0'], // added
    roleText: ['#06051d', '#06051d'],
    bloom: '12px', // the specimen glow
    keys: { white: '#cad5e2', black: '#0f1c36' }, // added
  },
  // Added: the console is dark only. Mist becomes paper, the void becomes ink; the blue stays.
  light: {
    surface: ['#f4f6fa', '#ffffff', '#e9edf5', '#dde3ee'],
    text: ['#06051d', '#1d293d', '#5c6478', '#8b94a8'],
    border: '#dde3ee',
    borderStrong: '#b9c2d4',
    action: '#007a52',
    actionText: '#ffffff',
    selected: '#dde3ee',
    selectedText: '#06051d',
    accent: '#1f6fb5',
    success: '#007a52',
    warning: '#8a5a00',
    danger: '#c2003d',
    successText: '#ffffff',
    warningText: '#ffffff',
    dangerText: '#ffffff',
    hues: ['#7c3aed', '#475569', '#7c2d12', '#ca8a04', '#65a30d'],
    onHue: '#ffffff',
    roles: ['#a21caf', '#4c1d95'],
    roleText: ['#ffffff', '#ffffff'],
    bloom: '0px',
    keys: { white: '#ffffff', black: '#1d293d' },
  },
};

// Textbook blueprint (Refero styles 520e6739, timescale.com, "industrial blueprint", and
// 7a8c99db, 19-86.fr, "architectural blueprint"): warm off-white paper, slate ink, hairline rules
// in stone, one vermilion for titles and figure numbers, one highlight yellow for the thing you
// act on, hard offset shadows instead of soft ones. Dark mode is added: ink and paper turned over.
export const blueprint: Palette = {
  id: 'blueprint',
  label: 'Textbook blueprint',
  light: {
    surface: ['#f6f4ee', '#fffdf8', '#efece4', '#e6e2d8'], // added: warmed from Canvas White
    text: ['#23272e', '#3b4048', '#6f7480', '#9a9ea8'], // added: Midnight Ink softened to slate, Shadow Gray, Silverline
    border: '#cfcbc0', // added: a stone rule
    borderStrong: '#23272e', // the ink rule
    action: '#f4e7a1', // Highlight Yellow, softened
    actionText: '#23272e',
    selected: '#f4e7a1',
    selectedText: '#23272e',
    accent: '#d9482b', // Action Orange, toned to vermilion
    success: '#2f7a4a', // added
    warning: '#8a5a00', // added
    danger: '#9b1137', // added: a crimson off the vermilion
    successText: '#ffffff',
    warningText: '#ffffff',
    dangerText: '#ffffff',
    hues: ['#2b5fb8', '#9333ea', '#1f8fa3', '#9c2f8c', '#b0a800'], // added
    onHue: '#ffffff',
    roles: ['#3f3f46', '#4c1d95'], // added
    roleText: ['#ffffff', '#ffffff'],
    bloom: '0px',
    keys: { white: '#fffdf8', black: '#23272e' },
  },
  dark: {
    surface: ['#1b1c1f', '#232428', '#2b2c31', '#35363c'],
    text: ['#ece9e1', '#cfcbc0', '#9b9a93', '#6f6e68'],
    border: '#3a3c41',
    borderStrong: '#ece9e1',
    action: '#5c5324',
    actionText: '#fff6c2',
    selected: '#5c5324',
    selectedText: '#fff6c2',
    accent: '#fe9b61',
    success: '#1bcc95',
    warning: '#fedc56',
    danger: '#f94173',
    successText: '#1b1c1f',
    warningText: '#1b1c1f',
    dangerText: '#1b1c1f',
    hues: ['#739bf5', '#dcaefe', '#85e9fb', '#ee81b8', '#8fe854'],
    onHue: '#1b1c1f',
    roles: ['#a4a698', '#ffeee8'],
    roleText: ['#1b1c1f', '#1b1c1f'],
    bloom: '0px',
    keys: { white: '#cfcbc0', black: '#1b1c1f' },
  },
};

// The Push 3 unit (https://www.ableton.com/en/push/manual/). The manual gives no colour values: it
// shows a matte black body, white legends, a dark display with white type and lamps in the track
// colours. Every value here is read from its figures by eye, so every value is added. The meaning
// colours are the yahaha Push palette's, which already hold the 0.12 OKLab spacing.
export const push3: Palette = {
  id: 'push-3',
  label: 'Push 3',
  dark: {
    surface: ['#050505', '#0f0f10', '#1a1a1c', '#2a2a2d'], // added: body, display ground, control cap, raised cap
    text: ['#ffffff', '#d8d8d8', '#8f8f92', '#4c4c50'], // added: lit legend, legend, dimmed legend, unlit print
    border: '#232325', // added
    borderStrong: '#4c4c50', // added
    action: '#ffffff', // added: a lit white lamp
    actionText: '#000000', // added
    selected: '#ffffff', // added: the display's selected block
    selectedText: '#000000', // added
    accent: '#a58cff', // added
    success: '#5fdc4a', // added: a playing clip's green
    warning: '#ffd60a', // added
    danger: '#e5534b', // added: record and arm
    successText: '#000000', // added
    warningText: '#000000', // added
    dangerText: '#000000', // added
    hues: ['#3b8eff', '#ff4f9e', '#ff9a2e', '#16c7a6', '#bd39ec'], // added
    onHue: '#000000', // added
    roles: ['#f57aff', '#3ff4ff'], // added
    roleText: ['#000000', '#000000'], // added
    bloom: '8px', // added: lamps spill light on the matte body
    keys: {
      white: '#ababab', // added
      black: '#141414', // added
    },
  },
  // The unit has one look. The light mode is a pale body of the same shape, for a page that is light.
  light: {
    surface: ['#ecebe8', '#dddcd8', '#d0cfcb', '#c1c0bc'], // added
    text: ['#111111', '#2b2b2b', '#63635f', '#a5a4a0'], // added
    border: '#c8c7c3', // added
    borderStrong: '#a5a4a0', // added
    action: '#111111', // added
    actionText: '#ffffff', // added
    selected: '#111111', // added
    selectedText: '#ffffff', // added
    accent: '#742fd3', // added
    success: '#1a7316', // added
    warning: '#c29a00', // added
    danger: '#ac1b18', // added
    successText: '#ffffff', // added
    warningText: '#000000', // added
    dangerText: '#ffffff', // added
    hues: ['#1257d6', '#d0186f', '#c85f00', '#008f78', '#a377c3'], // added
    onHue: '#ffffff', // added
    roles: ['#932180', '#005b6b'], // added
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px', // added
    keys: {
      white: '#f9f8f6', // added
      black: '#1f1f1d', // added
    },
  },
};

// Market (ryangavin/xmrz, first-mover/market, app/assets/stylesheets/application.css): a light
// trading dashboard that turns dark with the system. Blue is for controls and what is selected;
// success and danger say which side of a line a number is on, warning that it is close. The
// values are Market's own; what its stylesheet left to the pack (the text on a filled state, the
// role hues, bloom and keys) is taken from Linear's, which Market wore before it had a pack.
export const market: Palette = {
  id: 'market',
  label: 'Market',
  light: {
    surface: ['#eef1f5', '#ffffff', '#f5f7fa', '#e9edf2'],
    text: ['#17202b', '#4a5665', '#76828f', '#8b95a3'],
    border: '#e3e7ed',
    borderStrong: '#c3cad4',
    action: '#1668dc',
    actionText: '#ffffff',
    selected: '#e9edf2',
    selectedText: '#17202b',
    accent: '#1668dc',
    success: '#0a7a3d',
    warning: '#946c00', // changed from Market's #a86200, which read as its danger red
    danger: '#c8322b',
    successText: '#ffffff', // added: from Linear's light
    warningText: '#ffffff', // added: white, as black on Market's amber is 4.4:1
    dangerText: '#ffffff', // added: from Linear's light
    // Changed from Market's series (blue, orange, green, amber, pink): each read as the accent or a
    // state; these are kept apart from both and from each other (0.12 in OKLab).
    hues: ['#43afc1', '#8972b3', '#78b31c', '#e8777a', '#ce74e3'],
    onHue: '#000000', // added: the light hues are pale enough for black
    roles: ['#8e35a1', '#cb9317'], // added: a plum and an ochre, apart from the hues and states
    roleText: ['#ffffff', '#000000'], // added
    bloom: '0px', // added
    keys: { white: '#ffffff', black: '#17202b' }, // added: white, and Market's ink
  },
  dark: {
    surface: ['#10151c', '#171d26', '#1e2530', '#1f2733'],
    text: ['#e6e9ee', '#a9b3c0', '#738092', '#6b7686'],
    border: '#252d39',
    borderStrong: '#364151',
    action: '#4c9aff',
    actionText: '#0c1118',
    selected: '#1f2733',
    selectedText: '#e6e9ee',
    accent: '#4c9aff',
    success: '#2fbf71',
    warning: '#e0a030',
    danger: '#f0635a',
    successText: '#000000', // added: from Linear's dark
    warningText: '#000000', // added: from Linear's dark
    dangerText: '#000000', // added: from Linear's dark
    // Changed from Market's series, as in light.
    hues: ['#13dcf6', '#eca5fc', '#b6d431', '#feaaa9', '#1c989e'],
    onHue: '#0c1118', // added: Market's dark action text
    roles: ['#b45bc8', '#948739'], // added: as in light
    roleText: ['#000000', '#000000'], // added
    bloom: '0px', // added
    keys: { white: '#a9b3c0', black: '#10151c' }, // added: Market's second ink and ground
  },
};

// Graphite and Porcelain: the opaque pair (Figma zen collection, modes Graphite and Porcelain).
// Graphite is mix[flow]'s near-black instrument without the deck colours: solid panels stepped by
// tone, visual[flow]'s inks and stems. Porcelain is its daylight: warm paper, white cards, ink type.
const graphiteDark: Scheme = {
  surface: ['#0c0c0e', '#141417', '#1c1c20', '#26262b'], // Figma ground, sheet, tile, raised
  text: ['#ececed', '#b7b7be', '#8b8b93', '#5c5c64'], // visual[flow]'s --fg, --ui, --caption; faint a step up
  border: '#26262a', // Figma rim
  borderStrong: '#3a3a41',
  action: '#ececed',
  actionText: '#0a0a0b',
  selected: '#ececed',
  selectedText: '#0a0a0b',
  accent: '#b3b6bc', // visual[flow]'s neutral primary: the focus ring and the active underline
  success: '#51cd85',
  warning: '#f0b23c',
  danger: '#e0483f',
  successText: '#000000',
  warningText: '#000000',
  dangerText: '#000000',
  hues: ['#36b8ec', '#7c86ff', '#c86ef0', '#f2659f', '#d900af'], // frost's stems
  onHue: '#000000',
  roles: ['#c6e34a', '#3ff4ff'], // frost's deck roles
  roleText: ['#000000', '#000000'],
  bloom: '0px',
  keys: { white: '#ffffff', black: '#111113' },
};

const porcelainLight: Scheme = {
  surface: ['#ebe9e4', '#f6f5f2', '#fdfdfc', '#ffffff'], // Figma ground and sheet, then white cards
  text: ['#1a1a1c', '#45454b', '#606067', '#9a9aa1'], // Figma Porcelain; tertiary a step deeper for 5:1 on the ground
  border: '#dcdad5', // Figma rim
  borderStrong: '#b9b6b0',
  action: '#1a1a1c',
  actionText: '#ffffff',
  selected: '#1a1a1c',
  selectedText: '#f6f5f2',
  accent: '#55595f',
  success: '#1a7f45', // Figma #1f8a4c, deepened for white ink
  warning: '#a86400',
  danger: '#c42a22', // frost light's: clear of the warning
  successText: '#ffffff',
  warningText: '#ffffff',
  dangerText: '#ffffff',
  hues: ['#0080d0', '#5a48f0', '#a43fd0', '#d0187f', '#893271'], // frost light's stems
  onHue: '#ffffff',
  roles: ['#6f9a00', '#00a6b8'],
  roleText: ['#000000', '#000000'],
  bloom: '0px',
  keys: { white: '#fbfbfc', black: '#18181a' },
};

export const graphite: Palette = { id: 'graphite', label: 'Graphite & Porcelain', dark: graphiteDark, light: porcelainLight };

// X32: the Behringer X32's own face (Figma zen collection, mode X32). A blue-grey steel body,
// white print, a blue select lamp, and the scribble strips' saturated colours for the stems.
export const x32: Palette = {
  id: 'x32',
  label: 'X32 console',
  dark: {
    surface: ['#1a1d23', '#23272e', '#2c3139', '#3a3f49'], // Figma ground, sheet, tile, raised
    text: ['#ffffff', '#c9cdd5', '#9aa0aa', '#646a74'], // Figma X32; tertiary a step up for 5:1 on the body
    border: '#3a3f48', // Figma rim
    borderStrong: '#555b67',
    action: '#eceef2',
    actionText: '#101114',
    selected: '#eceef2', // a chosen row is a white plate, as the console's lit scribble strip
    selectedText: '#101114',
    accent: '#5aa9ff', // the select lamp: focus, the active control
    success: '#3fdc5a', // the meters' green
    warning: '#ffd21f',
    danger: '#ff3b30', // the clip lamp
    successText: '#000000',
    warningText: '#000000',
    dangerText: '#000000',
    hues: ['#00e5d4', '#9b7bff', '#ff4fd8', '#ffa3c8', '#ff8c1a'], // scribble strips: cyan, violet, magenta, pink, orange (blue is the lamp)
    onHue: '#000000',
    roles: ['#c8ff6a', '#2f6bff'],
    roleText: ['#000000', '#000000'],
    bloom: '0px',
    keys: { white: '#f4f5f7', black: '#121418' },
  },
  // added: the X32 has no light face; daylight is Porcelain with its blue lamp, the stems set clear of it
  light: { ...porcelainLight, accent: '#1f6fd6', hues: ['#00a3b0', '#7a3ff0', '#b02ec8', '#d0187f', '#893271'], roles: ['#6f9a00', '#d9a400'] },
};

// Crate-Digger (openflowfm/crate-digger app/style.css): a record-digging app in black, white and
// gold. The source's own values are kept (its ground, sidebar, panel and raised greys, its white and
// grey ink, its gold call to action and its green and red); everything else is added around them.
export const crateDigger: Palette = {
  id: 'crate-digger',
  label: 'Crate-Digger (grey & gold)',
  dark: {
    // 2.0: a dark room. The ground is near black, the one big panel a breath above it, cards and
    // buttons a step above that; the gold stays the one lamp.
    surface: ['#0a0a0a', '#131313', '#1c1c1c', '#272727'], // the room; the panel; a card; a button, a toast
    text: ['#f4f4f4', '#cfcfcf', '#9c9c9c', '#787878'], // --text; added; --muted; faint
    border: '#242424', // the hairline round a plate
    borderStrong: '#5c5c5c', // a field's edge, a divider that has to be seen
    action: '#e2b13c', // --accent: the gold button
    actionText: '#000000', // .primary color
    selected: '#3a2f10', // added: the gold laid over the dark panel, made solid
    selectedText: '#fbe6a8', // --gold-light: small gold text, lifted for the grey
    accent: '#f0c455', // --accent-hover: the brighter gold, for focus and carets
    success: '#4ade80', // --ok
    warning: '#d98a0d', // added: an amber, darker than the gold and apart from it
    danger: '#f87171', // --unclear
    successText: '#052e16', // added
    warningText: '#000000', // added
    dangerText: '#1f0505', // added
    hues: ['#8cbaf7', '#ae84f2', '#36dede', '#fe8acf', '#9ab580'], // added: blue, violet, cyan, pink, sage
    onHue: '#0a0a0a', // added
    roles: ['#f6f4ce', '#7089a4'], // added: a pale cream lamp, and a cool slate
    roleText: ['#000000', '#000000'], // added
    bloom: '0px', // added: flat
    keys: { white: '#f5f5f5', black: '#141414' }, // added
  },
  // Added: the same app printed on warm paper, with the gold deepened to stay legible.
  light: {
    surface: ['#faf9f6', '#f3f1ec', '#ebe8e1', '#e0dcd2'], // added
    text: ['#0a0a0a', '#2b2b2b', '#55524c', '#8a857b'], // added
    border: '#dcd7cc', // added
    borderStrong: '#b5ae9f', // added
    action: '#e2b13c', // --accent: the gold button, kept
    actionText: '#000000', // .primary color
    selected: '#f3e1ad', // added: a pale gold
    selectedText: '#3a2a05', // added
    accent: '#8a6206', // added: the gold deepened for carets and focus on paper
    success: '#15803d', // added
    warning: '#791b0f', // added: a brick red, darker than the danger
    danger: '#b91c1c', // added
    successText: '#ffffff', // added
    warningText: '#ffffff', // added
    dangerText: '#ffffff', // added
    hues: ['#0559d2', '#7f36bc', '#336163', '#aa167d', '#2a400c'], // added: the dark hues deepened
    onHue: '#ffffff', // added
    roles: ['#3e1e21', '#5b3862'], // added: an oxblood and a plum, the paper's deep inks
    roleText: ['#ffffff', '#ffffff'], // added
    bloom: '0px', // added
    keys: { white: '#fbfaf7', black: '#141414' }, // added
  },
};

export const palettes: Palette[] = [push, elektron, ableton, linear, market, classic, frost, claudeCode, bigRed, mixflow, console, blueprint, push3, graphite, x32, crateDigger];
