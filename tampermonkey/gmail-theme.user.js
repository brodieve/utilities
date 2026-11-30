// ==UserScript==
// @name         Gmail theme
// @namespace    https://github.com/brodieve/utilities
// @version      1.5.0
// @description  CSS-only theme for Gmail cool blue-grey neutrals, blue accent, auto light/dark.
// @author       Brodie
// @homepageURL  https://github.com/brodieve/utilities
// @supportURL   https://github.com/brodieve/utilities/issues
// @downloadURL  https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @updateURL    https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @icon         https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico
// @match        https://mail.google.com/*
// @match        https://docs.google.com/picker/*
// @match        https://ogs.google.com/u/*/widget/*
// @match        https://chat.google.com/u/*/frame*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// ==/UserScript==

// GM_addStyle (rather than a plain <style> with @grant none) gets past Gmail's
// CSP; GM_getValue/GM_setValue/GM_registerMenuCommand back the light/dark menu,
// and GM_addValueChangeListener carries a mode change into the iframes below.

(function () {
    'use strict';

    // Some of Gmail's popups are iframes from other Google origins, which
    // Gmail's own styles can't reach, so the script also runs in them:
    //   docs.google.com/picker  the To/Cc/Bcc "Select contacts" picker
    //   ogs.google.com/widget   the apps launcher ("Your favorites") and account menu
    //   chat.google.com/frame   the chat status menu ("Active" in the header)
    // There it injects only the palette and the Material 3 token mapping, and
    // only when Gmail opened the frame. Gmail's own internal frames are skipped,
    // as @noframes did before.
    const host = location.hostname;
    const isPicker = host === 'docs.google.com';
    const isChat = host === 'chat.google.com';
    const isWidget = host === 'ogs.google.com' || isChat;
    const isGmail = !isPicker && !isWidget;
    if (isGmail && window.top !== window.self) return;
    if (isPicker && !/^https:\/\/mail\.google\.com\//.test(document.referrer)) return;
    if (isWidget) {
        // These frames say who embedded them in an origin= query parameter.
        const origin = (location.search.match(/[?&]origin=([^&#]*)/) || [])[1];
        if (!origin || decodeURIComponent(origin) !== 'https://mail.google.com') return;
    }
    // Gmail's full Chat view (pt= frames: roster, conversation pane) is a whole
    // app this theme doesn't cover; tokens alone would leave it half themed.
    if (isChat && /[?&]pt=/.test(location.search)) return;

    // ---------- settings (stored by Tampermonkey, not in Gmail's localStorage) ----------
    const MODES = ['auto', 'light', 'dark'];
    let mode = GM_getValue('mode', 'auto');
    if (!MODES.includes(mode)) mode = 'auto';

    // How email bodies look in dark mode: 'dark' inverts them, 'paper' keeps
    // them on a light card exactly as the sender wrote them.
    const BODIES = ['dark', 'paper'];
    let body = GM_getValue('body', 'dark');
    if (!BODIES.includes(body)) body = 'dark';

    const applyMode = () => {
        const root = document.documentElement;
        if (root) {
            root.setAttribute('data-gt-mode', mode);
            root.setAttribute('data-gt-body', body);
        }
        return !!root;
    };

    // A change made from Gmail's menu also reaches iframes that are already open.
    GM_addValueChangeListener('mode', (_k, _old, v) => { if (MODES.includes(v)) { mode = v; applyMode(); } });
    GM_addValueChangeListener('body', (_k, _old, v) => { if (BODIES.includes(v)) { body = v; applyMode(); } });

    if (isGmail) GM_registerMenuCommand('Gmail theme: cycle auto / light / dark', () => {
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        GM_setValue('mode', mode);
        applyMode();
    });

    if (isGmail) GM_registerMenuCommand('Gmail theme: toggle dark / paper email bodies', () => {
        body = BODIES[(BODIES.indexOf(body) + 1) % BODIES.length];
        GM_setValue('body', body);
        applyMode();
    });

    const palette = `
/* ======================================================================
   Palette. Edit these and nothing else for most changes.
   ====================================================================== */
:root {
    --gt-bg:            #f3f5f9;
    --gt-surface:       #f9fafc;
    --gt-raised:        #ffffff;
    --gt-hover:         #e9edf3;
    --gt-selected:      #dfe9fd;
    --gt-border:        #dde2ea;
    --gt-text:          #111827;
    --gt-text-rgb:      17, 24, 39;         /* --gt-text as r, g, b, for rgba() */
    --gt-text-2:        #374151;
    --gt-muted:         #6b7280;
    --gt-accent:        #2563eb;
    --gt-accent-hover:  #1d4ed8;
    --gt-on-accent:     #ffffff;
    --gt-accent-soft:   rgba(37, 99, 235, 0.12);
    --gt-paper:         #ffffff;
    --gt-radius:        12px;
}

/* Dark values: applied for mode=dark, and for mode=auto when the OS is dark. */
:root[data-gt-mode="dark"] {
    color-scheme: dark;
    --gt-bg:            #0f1218;
    --gt-surface:       #161a22;
    --gt-raised:        #1d222c;
    --gt-hover:         #252b37;
    --gt-selected:      #1b2c4d;
    --gt-border:        #2b3240;
    --gt-text:          #f1f4f9;
    --gt-text-rgb:      241, 244, 249;
    --gt-text-2:        #c5cbd6;
    --gt-muted:         #8a93a3;
    --gt-accent:        #6aa3ff;
    --gt-accent-hover:  #8db9ff;
    --gt-on-accent:     #0b1220;
    --gt-accent-soft:   rgba(106, 163, 255, 0.20);
    --gt-paper:         #f8fafc;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) {
        color-scheme: dark;
        --gt-bg:            #0f1218;
        --gt-surface:       #161a22;
        --gt-raised:        #1d222c;
        --gt-hover:         #252b37;
        --gt-selected:      #1b2c4d;
        --gt-border:        #2b3240;
        --gt-text:          #f1f4f9;
        --gt-text-rgb:      241, 244, 249;
        --gt-text-2:        #c5cbd6;
        --gt-muted:         #8a93a3;
        --gt-accent:        #6aa3ff;
        --gt-accent-hover:  #8db9ff;
        --gt-on-accent:     #0b1220;
        --gt-accent-soft:   rgba(106, 163, 255, 0.20);
        --gt-paper:         #f8fafc;
    }
}

`;

    // Material 3 colour tokens mapped to the palette. Gmail and the contact
    // picker both read these, so they're shared.
    const tokens = `
    --gm3-sys-color-background:                var(--gt-bg) !important;
    --gm3-sys-color-surface:                   var(--gt-surface) !important;
    --gm3-sys-color-surface-bright:            var(--gt-surface) !important;
    --gm3-sys-color-surface-dim:               var(--gt-bg) !important;
    --gm3-sys-color-surface-container-lowest:  var(--gt-raised) !important;
    --gm3-sys-color-surface-container-low:     var(--gt-surface) !important;
    --gm3-sys-color-surface-container:         var(--gt-bg) !important;
    --gm3-sys-color-surface-container-high:    var(--gt-hover) !important;
    --gm3-sys-color-surface-container-highest: var(--gt-hover) !important;
    --gm3-sys-color-on-surface:                var(--gt-text) !important;
    --gm3-sys-color-on-surface-variant:        var(--gt-muted) !important;
    --gm3-sys-color-on-background:             var(--gt-text) !important;
    --gm3-sys-color-primary:                   var(--gt-accent) !important;
    --gm3-sys-color-on-primary:                var(--gt-on-accent) !important;
    --gm3-sys-color-primary-container:         var(--gt-accent-soft) !important;
    --gm3-sys-color-on-primary-container:      var(--gt-text) !important;
    --gm3-sys-color-secondary-container:       var(--gt-selected) !important;
    --gm3-sys-color-on-secondary-container:    var(--gt-text) !important;
    --gm3-sys-color-outline:                   var(--gt-border) !important;
    --gm3-sys-color-outline-variant:           var(--gt-border) !important;
`;

    const css = palette + `
/* ======================================================================
   Layer 1: remap Gmail's Material 3 tokens. Gmail's class names are
   minified and churn; these token names are far more stable, so most of
   the UI follows the palette even when the selectors below go stale.
   ====================================================================== */
html, body, [role="main"], [role="navigation"], [role="banner"], [role="dialog"], [role="alertdialog"] {${tokens}}

/* ======================================================================
   Layer 2: direct styling. ARIA roles first (stable), then Gmail's
   long-lived minified classes (may need touching up after redesigns).
   ====================================================================== */

/* ---------- shell ---------- */
html, body {
    background: var(--gt-bg) !important;
    color: var(--gt-text) !important;
}
/* Gmail paints a theme image / colour layer behind everything. */
.wl, .vI8oZc, .a4t, .yL, .bkL, .aeJ, .aUx {
    background: transparent !important;
}
::selection { background: var(--gt-accent-soft) !important; }

/* ---------- header + search ---------- */
/* The "Gmail" wordmark is an image with dark grey text; use Google's dark variant. */
:root[data-gt-mode="dark"] img[src*="logo_gmail_lockup_default"] {
    content: url("https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_dark_2x_r5.png") !important;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) img[src*="logo_gmail_lockup_default"] {
        content: url("https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_dark_2x_r5.png") !important;
    }
}
header[role="banner"], [role="banner"] {
    background: var(--gt-bg) !important;
}
/* When focused, Gmail grows this same form downward to hold the
   suggestions and filter chips, so the radius has to suit a tall panel as
   well as the one-line box (a pill radius turns the open panel into an
   ellipse). */
form[role="search"] {
    background: var(--gt-surface) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 24px !important;
    box-shadow: none !important;
}
/* The open panel's rows, spacers and chips are hard-coded #fff (.RZftce,
   .aRp, .gssb_e, .gssb_m, ...). Clear them at zero specificity so the
   form's colour shows through; suggestion hover ([role=option]:hover)
   still wins. The input keeps its inline background. */
:where(form[role="search"] :is(div, span, table, tbody, tr, td, button, [role="button"])
    :not([style*="background"])) {
    background-color: transparent !important;
}
/* Same for text: suggestions and chips use fixed dark greys. */
:where(form[role="search"] :not(input, svg, svg *, [style*="color"])) {
    color: var(--gt-text) !important;
}
form[role="search"] :is(.gssb_e, .RZftce, .aRp) { border-color: var(--gt-border) !important; }
form[role="search"] .gssb_m { color: var(--gt-text) !important; }
form[role="search"]:focus-within {
    background: var(--gt-raised) !important;
    border-color: var(--gt-accent) !important;
    box-shadow: 0 0 0 3px var(--gt-accent-soft) !important;
}
form[role="search"] input { color: var(--gt-text) !important; }
form[role="search"] input::placeholder { color: var(--gt-muted) !important; }
/* Search / filter icons are SVGs with a hard-coded grey fill. */
form[role="search"] svg, form[role="search"] svg path:not([fill="none"]) {
    fill: var(--gt-text-2) !important;
}

/* "Show search options" panel (.ZF-zT): fixed white panel, grey labels,
   white inputs. Its Size / Date / Search dropdowns are [role=listbox]
   buttons, which get the menu box below; set them a step back from the
   panel with a smaller radius, so they read as fields, not open menus. */
.ZF-zT {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: var(--gt-radius) !important;
}
.ZF-zT :is(.ZG, .ZG label) { color: var(--gt-text-2) !important; }
.ZF-zT label.bs3 { color: var(--gt-text) !important; }
.ZF-zT input:is(.ZH, .nr) {
    background: transparent !important;
    color: var(--gt-text) !important;
    border-color: var(--gt-border) !important;
}
.ZF-zT .J-JN-M-I[role="listbox"] {
    background: var(--gt-surface) !important;
    border-radius: 6px !important;
}
.ZF-zT input[type="checkbox"] { accent-color: var(--gt-accent) !important; }

/* Chat status chip ("Active"): hard-coded light grey pill and #1f1f1f
   label. The menu it opens is a chat.google.com iframe (see top). */
.lJradf {
    background: var(--gt-surface) !important;
    border: 1px solid var(--gt-border) !important;
}
.lJradf:hover, .lJradf[aria-expanded="true"] { background: var(--gt-hover) !important; }
.lJradf .C2Qm1d { color: var(--gt-text) !important; }
.lJradf svg { fill: var(--gt-text-2) !important; }

/* ---------- left nav ---------- */
[role="navigation"], :is(.aeN, .aBO) {
    background: transparent !important;
}
:is(.aeN, .aBO), :is(.aeN, .aBO) * { color: var(--gt-text-2) !important; }
[role="navigation"] a, :is(.aeN, .aBO) .nU, :is(.aeN, .aBO) .bsU { color: var(--gt-text-2) !important; }
:is(.aeN, .aBO) .TO:hover, :is(.aeN, .aBO) .aim:hover .TO { background: var(--gt-hover) !important; }
:is(.aeN, .aBO) .TO.nZ, :is(.aeN, .aBO) .ain .TO {
    background: var(--gt-selected) !important;
}
/* accent-hover, not accent: in light mode plain accent on --gt-selected is
   only 4.2:1. */
:is(.aeN, .aBO) .TO.nZ .nU, :is(.aeN, .aBO) .TO.nZ a, :is(.aeN, .aBO) .TO.nZ .bsU,
:is(.aeN, .aBO) .ain .nU, :is(.aeN, .aBO) .ain a, :is(.aeN, .aBO) .ain .bsU {
    color: var(--gt-accent-hover) !important;
    font-weight: 600 !important;
}
/* Unread count badge on the Mail rail icon: white on Gmail's red, not the
   nav's grey (1.6:1 in light mode). */
.XU.aH6 { color: #fff !important; }

/* Compose button */
.T-I.T-I-KE.L3, .z0 > .L3 {
    background: var(--gt-accent) !important;
    color: var(--gt-on-accent) !important;
    border-radius: 14px !important;
    box-shadow: none !important;
}
.T-I.T-I-KE.L3:hover, .z0 > .L3:hover {
    background: var(--gt-accent-hover) !important;
}

/* ---------- main column: list + reading pane container ---------- */
[role="main"], .bkK > .nH, .aeF {
    background: var(--gt-surface) !important;
    border-radius: var(--gt-radius) !important;
}
[role="toolbar"], .G-atb {
    background: transparent !important;
    border-color: var(--gt-border) !important;
}
/* Once the list scrolls, Gmail pins its toolbar and paints a white layer
   behind it (.aeI .wZkTXb .D::after). It must stay opaque so rows scroll
   underneath, so give it the list's surface colour instead. */
.aeI .wZkTXb .D, .aeI .wZkTXb .D::after { background-color: var(--gt-surface) !important; }

/* Inbox tabs (Primary / Promotions / ...) */
[role="tab"], .aKz { color: var(--gt-muted) !important; }
[role="tab"][aria-selected="true"], [role="tab"][aria-selected="true"] .aKz {
    color: var(--gt-accent) !important;
}
.aKh .aKk[aria-selected="true"]::after, [role="tab"][aria-selected="true"] .aKu {
    background: var(--gt-accent) !important;
}

/* ---------- thread list rows ---------- */
tr.zA {
    background: var(--gt-surface) !important;
    border-bottom: 1px solid var(--gt-border) !important;
    box-shadow: none !important;
}
tr.zA.yO { background: var(--gt-surface) !important; }      /* read */
tr.zA.zE { background: var(--gt-raised) !important; }       /* unread */
tr.zA:hover {
    background: var(--gt-hover) !important;
    box-shadow: inset 3px 0 0 var(--gt-border) !important;
}
tr.zA.x7, tr.zA.btb {                                         /* selected / focused */
    background: var(--gt-selected) !important;
    box-shadow: inset 3px 0 0 var(--gt-accent) !important;
}
/* Muted text is under 4.5:1 on the selected blue; use the secondary text colour. */
:is(tr.zA.x7, tr.zA.btb) :is(.y2, .Zt, .xW, .xW span) { color: var(--gt-text-2) !important; }
tr.zA .yW, tr.zA .yW span { color: var(--gt-text-2) !important; }  /* sender */
tr.zA .bog { color: var(--gt-text-2) !important; }                 /* subject */
tr.zA .y2, tr.zA .Zt { color: var(--gt-muted) !important; }        /* snippet */
tr.zA .xW span, tr.zA .xW { color: var(--gt-muted) !important; }   /* date */
tr.zA.zE .yW, tr.zA.zE .yW span, tr.zA.zE .bog, tr.zA.zE .xW span {
    color: var(--gt-text) !important;
    font-weight: 700 !important;
}
/* Star + importance markers pick up the accent */
tr.zA .T-KT.T-KT-Jp::before { color: var(--gt-accent) !important; }

/* ---------- reading pane ---------- */
.hP { color: var(--gt-text) !important; }                          /* subject heading */
.gD, .gD span { color: var(--gt-text) !important; }                /* sender name */
.go, .g3, .ajB, .hb, .iw .gE { color: var(--gt-muted) !important; } /* address, date */
.adn, .h7, .kv, .gs { background: transparent !important; }
.kv:hover, .kQ:hover { background: var(--gt-hover) !important; }  /* collapsed msgs */
.Bk .G3 { border-color: var(--gt-border) !important; }
/* Label chips next to the subject (.hN) carry their colours as inline
   --cv-colored-label-* variables. The style attribute has no literal
   "background", so the container reset below would clear the chip; paint it
   from the label's own colours. */
.hN {
    background-color: var(--cv-colored-label-bg-color) !important;
    color: var(--cv-colored-label-text-color) !important;
}

/* Gmail paints white on a stack of nested containers in the main column and
   reading pane (.iY, .G3, .Bk, .h7, ...). Rather than chase each minified
   class, clear backgrounds on every container there so our surface shows
   through. :where() gives this zero specificity, so any targeted rule in this
   sheet (row states, hovers, buttons) still wins. Left alone: the email body,
   anything with an inline background (label chips, sender colours), and
   menus/tooltips/dialogs, which have their own rules. */
:where(:is([role="main"], .bkK, .iY) :is(div, table, h2, h3)
    :not(.a3s, .a3s *, [style*="background"], [role="menu"], [role="menu"] *,
         [role="tooltip"], [role="tooltip"] *, [role="dialog"], [role="dialog"] *)) {
    background-color: transparent !important;
}

/* Dark mode: Gmail hard-codes dark greys and dark blues on the chrome around
   messages (calendar cards, "One attachment", "Scanned by Gmail", attachment
   chips), which vanish once the white behind them is gone. Give everything
   in the main column readable text, links the accent. Wrapped in :where() so
   it has zero specificity: every targeted colour rule in this sheet still
   wins. Same exclusions as the background reset above, plus inline colours. */
:where(:root[data-gt-mode="dark"] :is([role="main"], .bkK, .iY)
    :not(.a3s, .a3s *, [style*="color"], [role="menu"], [role="menu"] *,
         [role="tooltip"], [role="tooltip"] *, [role="dialog"], [role="dialog"] *)) {
    color: var(--gt-text-2) !important;
}
:where(:root[data-gt-mode="dark"] :is([role="main"], .bkK, .iY)
    :is(a, [role="link"]):not(.a3s *, [style*="color"])) {
    color: var(--gt-accent) !important;
}
@media (prefers-color-scheme: dark) {
    :where(:root:not([data-gt-mode="light"]) :is([role="main"], .bkK, .iY)
        :not(.a3s, .a3s *, [style*="color"], [role="menu"], [role="menu"] *,
             [role="tooltip"], [role="tooltip"] *, [role="dialog"], [role="dialog"] *)) {
        color: var(--gt-text-2) !important;
    }
    :where(:root:not([data-gt-mode="light"]) :is([role="main"], .bkK, .iY)
        :is(a, [role="link"]):not(.a3s *, [style*="color"])) {
        color: var(--gt-accent) !important;
    }
}

/* Dark mode, menus and popovers: same problem. The menu box gets our colours
   (see "menus" below) but Gmail hard-codes #1f1f1f / #444746 on what's inside,
   e.g. Quick settings (.IU), so lift every descendant without its own inline
   colour. Then: section headings muted, text buttons (Customize, View all,
   See all settings) accent, and the dark glyph icons (close, info) inverted. */
:where(:root[data-gt-mode="dark"] :is([role="menu"], .IU) :not([style*="color"])) {
    color: var(--gt-text) !important;
}
:root[data-gt-mode="dark"] .IU :is(.OG, .Q5 > div:first-child) { color: var(--gt-muted) !important; }
:root[data-gt-mode="dark"] .IU :is(.OD, .Tj, a) { color: var(--gt-accent) !important; }
:root[data-gt-mode="dark"] .IU .Tj { border-color: var(--gt-border) !important; background: transparent !important; }
:root[data-gt-mode="dark"] .IU .Tj:hover, :root[data-gt-mode="dark"] .IU .OD:hover { background: var(--gt-accent-soft) !important; }
:root[data-gt-mode="dark"] .IU :is(.OB, .SV) { filter: invert(0.85) !important; }
:root[data-gt-mode="dark"] .IU :is(.Q3, .XP, .Q0) { border-color: var(--gt-border) !important; }
:root[data-gt-mode="dark"] .IU input { accent-color: var(--gt-accent) !important; }
@media (prefers-color-scheme: dark) {
    :where(:root:not([data-gt-mode="light"]) :is([role="menu"], .IU) :not([style*="color"])) {
        color: var(--gt-text) !important;
    }
    :root:not([data-gt-mode="light"]) .IU :is(.OG, .Q5 > div:first-child) { color: var(--gt-muted) !important; }
    :root:not([data-gt-mode="light"]) .IU :is(.OD, .Tj, a) { color: var(--gt-accent) !important; }
    :root:not([data-gt-mode="light"]) .IU .Tj { border-color: var(--gt-border) !important; background: transparent !important; }
    :root:not([data-gt-mode="light"]) .IU .Tj:hover, :root:not([data-gt-mode="light"]) .IU .OD:hover { background: var(--gt-accent-soft) !important; }
    :root:not([data-gt-mode="light"]) .IU :is(.OB, .SV) { filter: invert(0.85) !important; }
    :root:not([data-gt-mode="light"]) .IU :is(.Q3, .XP, .Q0) { border-color: var(--gt-border) !important; }
    :root:not([data-gt-mode="light"]) .IU input { accent-color: var(--gt-accent) !important; }
}

/* Email bodies are arbitrary sender HTML with hard-coded light-mode colours.
   Base style: a light "paper" card, the sender's HTML untouched. */
.a3s {
    background: var(--gt-paper) !important;
    color: #1f1e1d !important;
    border-radius: 10px !important;
    padding: 16px !important;
}
.a3s a { color: #1d4ed8 !important; }

/* Dark bodies (default; Tampermonkey menu toggles back to paper): invert the
   whole body and rotate hues back, the way Dark Reader and mobile mail apps
   do. White becomes dark, dark text becomes light, brand colours keep roughly
   their hue. Images, video and background images get the same filter again,
   which cancels it so photos and logos look normal. The paper colour is
   chosen so that, once inverted, it lands near --gt-surface. */
:root[data-gt-mode="dark"][data-gt-body="dark"] .a3s {
    background: #dde1e9 !important;
    filter: invert(1) hue-rotate(180deg) !important;
}
:root[data-gt-mode="dark"][data-gt-body="dark"] .a3s :is(img, video, picture, canvas, iframe,
    [style*="background-image"], [background]):not([style*="background-image"] *, [background] *) {
    filter: invert(1) hue-rotate(180deg) !important;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"])[data-gt-body="dark"] .a3s {
        background: #dde1e9 !important;
        filter: invert(1) hue-rotate(180deg) !important;
    }
    :root:not([data-gt-mode="light"])[data-gt-body="dark"] .a3s :is(img, video, picture, canvas, iframe,
        [style*="background-image"], [background]):not([style*="background-image"] *, [background] *) {
        filter: invert(1) hue-rotate(180deg) !important;
    }
}

/* Quick reply / reply box */
.amn, .ip.adB, .ip.iq { background: transparent !important; }
.amn .ams, .bkH, .bkG {
    color: var(--gt-text-2) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 999px !important;
    background: var(--gt-raised) !important;
}
.amn .ams:hover, .bkH:hover, .bkG:hover { background: var(--gt-hover) !important; }

/* ---------- Material 3 dialogs (New label, ...) ----------
   The surface reads var(--eNKeTe, surface-container-high), and some dialogs
   pin --eNKeTe to #fff (.aPQh7c), which no token mapping reaches. */
.uW2Fw-bHo { background-color: var(--gt-raised) !important; }
/* Their filled button (Create, ...) is a fixed Google blue, and #f1f3f4 when
   disabled. */
.eV8l8d:not(:disabled) {
    background-color: var(--gt-accent) !important;
    --gm3-button-text-label-text-color: var(--gt-on-accent) !important;
    --gm3-button-text-hover-label-text-color: var(--gt-on-accent) !important;
    --gm3-button-text-focus-label-text-color: var(--gt-on-accent) !important;
    --gm3-button-text-pressed-label-text-color: var(--gt-on-accent) !important;
}
.eV8l8d:disabled { background-color: var(--gt-hover) !important; }

/* ---------- compose window ---------- */
.nH.Hd, [role="dialog"] .aDh, .AD {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
}
/* Like the reading pane, Gmail paints white on a stack of nested tables and
   cells inside compose (.aoI, .I5, .GP, .An, ...). Clear them all so the
   dialog's colour shows through; :where() keeps this at zero specificity,
   so the Send button, arrows, menus and chips keep their own rules. Text
   gets the same treatment, so nothing is left in Gmail's hard-coded greys. */
:where(.nH.Hd :is(div, table, tbody, tr, td, form, h2, span)
    :not([style*="background"], [role="menu"], [role="menu"] *, .afA, .afA *)) {
    background-color: transparent !important;
}
:where(.nH.Hd :not([style*="color"], [role="menu"] *, .afA *)) {
    color: var(--gt-text) !important;
}
.nH.Hd .Hy { background: var(--gt-hover) !important; }              /* title bar */
.nH.Hd .gO, .nH.Hd .aB { color: var(--gt-muted) !important; }        /* From/To labels, Cc/Bcc */
.nH.Hd .aoH, .nH.Hd .aoH path { fill: var(--gt-text-2) !important; } /* title bar icons */
.nH.Hd input, .nH.Hd .Am, .nH.Hd .aoT {
    background: transparent !important;
    color: var(--gt-text) !important;
}
.nH.Hd .aoT::placeholder { color: var(--gt-muted) !important; }
.nH.Hd .aoD, .nH.Hd .wO, .nH.Hd .fX { border-color: var(--gt-border) !important; }
/* Bottom toolbar (attach, link, emoji, trash, formatting) is dark glyph
   sprites; lift them in dark mode like the other icons. */
:root[data-gt-mode="dark"] .nH.Hd :is(.aaA, .og, .dv) { filter: invert(0.85) !important; }
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) .nH.Hd :is(.aaA, .og, .dv) { filter: invert(0.85) !important; }
}
.T-I.J-J5-Ji.aoO {                                                 /* Send */
    background: var(--gt-accent) !important;
    color: var(--gt-on-accent) !important;
    border-radius: 999px 0 0 999px !important;
}
.T-I.J-J5-Ji.hG { background: var(--gt-accent-hover) !important; } /* send options */

/* ---------- menus, popovers, tooltips ---------- */
/* Recipient pickers ([peoplekit-id]) use role=listbox for the input row and
   the results list too; they get their own rules below, not the menu box. */
[role="menu"], [role="listbox"]:not([peoplekit-id]), .J-M, .ajA, .aSs {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 10px !important;
}
[role="menuitem"], [role="menuitemcheckbox"], [role="option"], .J-N {
    color: var(--gt-text) !important;
}
[role="menuitem"]:hover, [role="option"]:hover, .J-N-JT { background: var(--gt-hover) !important; }
/* Keyboard-focused item in the header menus (Help, ...) is a fixed #eee. */
[role="menu"] [role="menuitem"]:focus, [role="menu"] .bk5 { background: var(--gt-hover) !important; }

/* ---------- input tools (keyboard button beside the pager) ----------
   An older widget family (.d-Na-*, dialog .d-Qs-*) with fixed whites and
   greys: the dropdown, and its "Input Tools Settings" dialog. */
ul.d-Na-JG-M {
    background: var(--gt-raised) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 10px !important;
}
ul.d-Na-JG-M .d-Na-N, ul.d-Na-JG-M .d-Na-N * { color: var(--gt-text) !important; }
ul.d-Na-JG-M .d-Na-N-JW { background: var(--gt-hover) !important; }  /* highlighted */
ul.d-Na-JG-M .d-Na-axR { border-color: var(--gt-border) !important; } /* separator */
.d-Qs-Md {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: var(--gt-radius) !important;
}
:where(.d-Qs-Md :is(div, ul, li, span, h3):not(.d-Qs-aEu, .d-Qs-aEu *)) {
    background-color: transparent !important;
}
:where(.d-Qs-Md :not(button, .d-Qs-aEu, .d-Qs-aEu *)) { color: var(--gt-text) !important; }
.d-Qs-Md :is(.d-Qs-axQ-K7, .d-Qs-KO-K7) { color: var(--gt-text-2) !important; }  /* list headings */
.d-Qs-Md [role="tree"], .d-Qs-Md .J-ayz-axC { border-color: var(--gt-border) !important; }
.d-Qs-Md .d-Qs-aEu {                                                 /* ON / OFF switch */
    background: var(--gt-surface) !important;
    border-color: var(--gt-border) !important;
    box-shadow: none !important;
    color: var(--gt-text-2) !important;
}
.d-Qs-Md .d-Qs-aEu .d-Qs-Ko { color: var(--gt-text-2) !important; }
.d-Qs-Md .d-Qs-aEu .d-Qs-Kp { background: var(--gt-accent) !important; color: var(--gt-on-accent) !important; }
.d-Qs-Md .d-Qs-K1 {                                                  /* switch thumb */
    background: var(--gt-hover) !important;
    border-color: var(--gt-border) !important;
}
.d-Qs-Md .d-Qs-aLg {                                                 /* add / remove / reorder arrows */
    background: var(--gt-surface) !important;
    border-color: var(--gt-border) !important;
}
.d-Qs-Md [role="treeitem"]:hover, .d-Qs-Md .J-ayz-J8-Ka { background: var(--gt-hover) !important; }
.d-Qs-Md button.d-Qs-aAL-JE {                                        /* OK */
    background: var(--gt-accent) !important;
    color: var(--gt-on-accent) !important;
    border-color: var(--gt-accent) !important;
}
.d-Qs-Md button.d-Qs-at6-I:not(.d-Qs-aAL-JE) {                       /* Cancel */
    background: var(--gt-surface) !important;
    color: var(--gt-text) !important;
    border-color: var(--gt-border) !important;
}

/* ---------- old-style notices ----------
   "Missing message notifications?" card, bottom right (.bjd). */
.bjd {
    background: var(--gt-raised) !important;
    color: var(--gt-text-2) !important;
    border: 1px solid var(--gt-border) !important;
}
.bjd .bje { color: var(--gt-text) !important; }
.bjd .by7 { color: var(--gt-accent) !important; }                       /* No thanks */
.bjd .bi5 { background: var(--gt-accent) !important; color: var(--gt-on-accent) !important; } /* Learn more */

/* ---------- To / Cc / From recipient autocomplete ("peoplekit") ----------
   Colours come from its own --pkw-* variables with white / grey fallbacks.
   Map the text and container ones to the palette. --pkw-background is left
   alone: the widget also uses it for hover and chip overlays, so the panel
   and rows are painted directly instead. */
html, body, [role="dialog"] {
    --pkw-on-surface:               var(--gt-text) !important;
    --pkw-on-surface-variant:       var(--gt-muted) !important;
    --pkw-primary:                  var(--gt-accent) !important;
    --pkw-surface-container:        var(--gt-raised) !important;
    --pkw-surface-container-high:   var(--gt-raised) !important;
}
.afA, .agJ { background: var(--gt-raised) !important; }               /* results panel, rows */
.agJ:hover, .agJ.bjE, .agJ[aria-selected="true"] {                    /* hover / keyboard focus */
    background: var(--gt-hover) !important;
}
.aCJ, .aGb, .afx, .ahx { background: transparent !important; }        /* input row, list */
.afA {
    border: 1px solid var(--gt-border) !important;
    border-radius: 10px !important;
}
.aL8 { color: var(--gt-text) !important; }                           /* contact name */
.aXS { color: var(--gt-muted) !important; }                          /* contact address */
input.agP { color: var(--gt-text) !important; background: transparent !important; }
input.agP::placeholder, .aIa { color: var(--gt-muted) !important; }

/* ---------- side panel (Calendar/Keep/Tasks rail) ---------- */
.bAw, .brC-aT5-aOt-Jw, .bse-bvF-I { background: var(--gt-bg) !important; }

/* ---------- icons ---------- */
/* Gmail's monochrome icons are dark glyphs on light. In dark mode lift them.
   .T-KT is the star (list rows and message header); .T-KT-Jp is a starred
   star, which is already yellow and left alone. */
/* .d-Na-J3 / .d-Na-hFsbo are the input-tools keyboard sprites and arrow;
   .bjd .bja / .bjb the close button and bell on the notifications card. */
:root[data-gt-mode="dark"] .asa, :root[data-gt-mode="dark"] .T-I-J3,
:root[data-gt-mode="dark"] :is(.aeN, .aBO) .qj, :root[data-gt-mode="dark"] .aio .qj,
:root[data-gt-mode="dark"] .T-KT:not(.T-KT-Jp),
:root[data-gt-mode="dark"] :is(.d-Na-J3, .d-Na-hFsbo, .d-Qs-Jq-ax3, .d-Qs-Md .d-Na-JX-ax3),
:root[data-gt-mode="dark"] .bjd :is(.bja, .bjb) {
    filter: invert(0.85) !important;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) .asa, :root:not([data-gt-mode="light"]) .T-I-J3,
    :root:not([data-gt-mode="light"]) :is(.aeN, .aBO) .qj, :root:not([data-gt-mode="light"]) .aio .qj,
    :root:not([data-gt-mode="light"]) .T-KT:not(.T-KT-Jp),
    :root:not([data-gt-mode="light"]) :is(.d-Na-J3, .d-Na-hFsbo, .d-Qs-Jq-ax3, .d-Qs-Md .d-Na-JX-ax3),
    :root:not([data-gt-mode="light"]) .bjd :is(.bja, .bjb) {
        filter: invert(0.85) !important;
    }
}

/* Dropdown arrows ("to me ▾", More labels, toolbar menus) are a black PNG
   painted as a background, so they can't be recoloured directly. Use the same
   PNG as a mask over an accent fill: same shape and size, our colour. Clear
   the icon-invert filter above, which would otherwise turn blue into orange. */
.ajz, .G-asx, .nH.Hd .az2 .J-JN-M-I-JG {
    background: var(--gt-accent) !important;
    -webkit-mask: url("https://www.gstatic.com/images/icons/material/system_gm/2x/arrow_drop_down_black_20dp.png") center / 20px no-repeat !important;
    mask: url("https://www.gstatic.com/images/icons/material/system_gm/2x/arrow_drop_down_black_20dp.png") center / 20px no-repeat !important;
    filter: none !important;
    opacity: 1 !important;
}

/* The arrow on Send's "more send options" half sits on an accent button. */
.T-I.hG .G-asx { background: var(--gt-on-accent) !important; }

/* ---------- scrollbars ---------- */
* { scrollbar-color: var(--gt-border) transparent; }
`;

    // The contact picker is plain Material 3: its colours all come from the
    // tokens, which it sets on <body> and on some inner containers, so map them
    // on every element. Search-match highlights are a fixed yellow; keep their
    // text dark so they stay readable in dark mode.
    const pickerCss = palette + `
html, body, body * {${tokens}
    --gm3-sys-color-secondary:                 var(--gt-accent) !important;
    --gm3-sys-color-on-surface-rgb:            var(--gt-text-rgb) !important;   /* disabled text, overlays */
    /* The picker is one raised panel; its search pill is the next level up. */
    --gm3-sys-color-background:                var(--gt-raised) !important;
    --gm3-sys-color-surface:                   var(--gt-raised) !important;
    --gm3-sys-color-surface-container:         var(--gt-raised) !important;
    --gm3-sys-color-surface-container-high:    var(--gt-raised) !important;
}
html, body { background: var(--gt-raised) !important; color: var(--gt-text) !important; }
.azC3yf > span, .ppVFZc > span { color: #1f1f1f !important; }
.fjSJOb svg { fill: var(--gt-muted) !important; }                    /* search icon */
* { scrollbar-color: var(--gt-border) transparent; }
`;

    // Apps launcher, account menu (ogs.google.com) and chat status menu
    // (chat.google.com) are Material 3 too, so the token mapping does most of
    // it. Their pages stay transparent: each draws its own rounded panel.
    // Gmail reuses its spare chat frames for other Chat popups, so there only
    // menus (and the element holding one) are themed.
    const widgetScope = isChat
        ? ':has(> [role="menu"]), [role="menu"], [role="menu"] *'
        : 'html, body, body *';
    const widgetCss = palette + `
${widgetScope} {${tokens}
    --gm3-sys-color-secondary:                 var(--gt-accent) !important;
    --gm3-sys-color-on-surface-rgb:            var(--gt-text-rgb) !important;
    --gm3-sys-color-on-background-rgb:         var(--gt-text-rgb) !important;
    /* Each is one raised panel; tiles and rows inside it are a step up. */
    --gm3-sys-color-background:                var(--gt-raised) !important;
    --gm3-sys-color-surface:                   var(--gt-raised) !important;
    --gm3-sys-color-surface-container:         var(--gt-raised) !important;
    --gm3-sys-color-surface-container-low:     var(--gt-raised) !important;
    --gm3-sys-color-surface-container-high:    var(--gt-hover) !important;
    --gm3-sys-color-surface-container-highest: var(--gt-hover) !important;
}
* { scrollbar-color: var(--gt-border) transparent; }
[role="menu"] [role="separator"] {
    background-color: var(--gt-border) !important;
    border-color: var(--gt-border) !important;
}

/* Account menu: cards and rows are fixed #fff, its links #303030, the
   avatar-side icon circles fixed light, and the button a fixed Google blue. */
.Agku8b { background-color: var(--gt-raised) !important; }
a.Agku8b:hover, a.Agku8b:focus-visible { background-color: var(--gt-hover) !important; }
:is(.scjzPc, .Ygp3tc, .Z6NXed) { color: var(--gt-text-2) !important; }
svg.NMm5M { background-color: var(--gt-hover) !important; fill: var(--gt-text-2) !important; color: var(--gt-text-2) !important; }
.k5Ptlb.O52YZb { background-color: var(--gt-accent) !important; }
.k5Ptlb.O52YZb, .k5Ptlb.O52YZb * { color: var(--gt-on-accent) !important; }
`;

    // GM_addStyle is fine at document-start: Tampermonkey queues the sheet until
    // the document has somewhere to put it.
    GM_addStyle(isPicker ? pickerCss : isWidget ? widgetCss : css);

    // <html> may not exist yet at document-start; set the mode attribute as soon as it does.
    if (!applyMode()) {
        const observer = new MutationObserver(() => {
            if (applyMode()) observer.disconnect();
        });
        observer.observe(document, { childList: true });
    }
})();
