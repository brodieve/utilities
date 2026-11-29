# tampermonkey

Userscripts. Each one updates itself from `main` via `@updateURL`, so merging a
change to a script and bumping its `@version` ships it to every browser that has
it installed on Tampermonkey's next update check.

## gmail-theme.user.js

Restyles Gmail in Claude's palette (warm neutrals, clay accent). Light and dark
follow the OS by default.

**Install:** open
<https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js>
with Tampermonkey installed and click Install.

**Light/dark:** Tampermonkey menu → *Gmail theme: cycle auto / light / dark*.
Gmail's own theme is best left on *Default*.

**Editing:** change the `--gt-*` palette at the top of the CSS for colours. The
rest has two layers:

1. Overrides of Gmail's Material 3 colour tokens (`--gm3-sys-color-*`). These
   rarely change, so most of the UI keeps the palette through Gmail redesigns.
2. Selectors for specific parts of the UI: ARIA roles where possible, otherwise
   Gmail's minified class names (`.zA`, `.aeN`, …). These can break when Gmail
   ships UI changes; find the new class in DevTools and update it.

Bump `@version` with every change, or Tampermonkey won't pick it up.

Email bodies (`.a3s`) are deliberately kept on a light "paper" card in dark mode.
Sender HTML hard-codes colours, and recolouring it makes a lot of mail unreadable.
