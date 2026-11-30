# tampermonkey

Userscripts. Each one updates itself from `main` via `@updateURL`, so merging a
change to a script and bumping its `@version` ships it to every browser that has
it installed on Tampermonkey's next update check.

## gmail-theme.user.js

Restyles Gmail with cool blue-grey neutrals and a blue accent. Light and dark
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

The script also matches a few iframes from other Google origins, which Gmail's
styles can't reach:

| iframe | What it is | Only when |
|---|---|---|
| `docs.google.com/picker/*` | To/Cc/Bcc "Select contacts" picker | `document.referrer` is Gmail |
| `ogs.google.com/u/*/widget/*` | Apps launcher ("Your favorites"), account menu | `origin=https://mail.google.com` in the URL |
| `chat.google.com/u/*/frame*` | Chat status menu ("Active" in the header) | as above, and not a `pt=` frame |

There the script injects only the palette, the Material 3 token mapping and a
few fixed-colour overrides. In chat frames only menus are themed: Gmail's
full Chat view (`pt=` frames) is a whole app the theme doesn't cover, and
Gmail reuses the spare chat frames for other popups. Gmail's own internal
iframes are skipped, as `@noframes` did before. Mode changes from the
Tampermonkey menu reach already-open iframes through
`GM_addValueChangeListener`.

**Email bodies in dark mode:** inverted to dark by default (images are
re-inverted so they look normal). Mail that is already dark-themed will come
out light; if that bothers you, Tampermonkey menu → *Gmail theme: toggle dark /
paper email bodies* puts bodies back on a light "paper" card, untouched.

### Testing without logging in

`test/render.js` renders a saved Gmail page with the theme applied and
screenshots it in light, dark, and dark-with-paper-bodies. It also lists any
text with contrast below 4.5:1, which is how "invisible text" bugs show up.

1. In Gmail, open the state you want to test (a message, Quick settings, …)
   and save it: Firefox *Save Page As → Web Page, complete*, or the
   SingleFile extension. Turn the theme off first, or let step 2 strip it.
2. Strip scripts and the old theme copy:
   `python3 -I tampermonkey/test/clean-snapshot.py saved.html tampermonkey/test/snapshots/page.html`
3. `node tampermonkey/test/render.js tampermonkey/test/snapshots/page.html`
   (add `--picker` for a saved contact-picker frame; it then gets the CSS the
   script injects there)

The page is loaded with JavaScript off and all network requests blocked
except `*.gstatic.com` (Google's public icon CDN). **Saved pages contain your
mail, names and addresses**, so `tampermonkey/test/snapshots/` is gitignored;
use a test account where you can.
