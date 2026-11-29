// ==UserScript==
// @name         Gmail theme
// @namespace    https://github.com/brodieve/utilities
// @version      1.4.2
// @description  CSS-only theme for Gmail cool blue-grey neutrals, blue accent, auto light/dark.
// @author       Brodie
// @homepageURL  https://github.com/brodieve/utilities
// @supportURL   https://github.com/brodieve/utilities/issues
// @downloadURL  https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @updateURL    https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @icon         https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico
// @match        https://mail.google.com/*
// @match        https://docs.google.com/picker/*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

// GM_addStyle (rather than a plain <style> with @grant none) gets past Gmail's
// CSP; GM_getValue/GM_setValue/GM_registerMenuCommand back the light/dark menu.

(function () {
    'use strict';

    // Gmail opens the To/Cc/Bcc "Select contacts" picker as a docs.google.com
    // iframe, which Gmail's own styles can't reach, so the script also runs
    // there. Everything else stays as before: Gmail's top-level page only (its
    // internal frames are left alone), and only pickers that Gmail opened.
    const isPicker = location.hostname === 'docs.google.com';
    if (!isPicker && window.top !== window.self) return;
    if (isPicker && !/^https:\/\/mail\.google\.com\//.test(document.referrer)) return;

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

    if (!isPicker) GM_registerMenuCommand('Gmail theme: cycle auto / light / dark', () => {
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        GM_setValue('mode', mode);
        applyMode();
    });

    if (!isPicker) GM_registerMenuCommand('Gmail theme: toggle dark / paper email bodies', () => {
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
html, body, [role="main"], [role="navigation"], [role="banner"], [role="dialog"] {${tokens}}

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
:is(.aeN, .aBO) .TO.nZ .nU, :is(.aeN, .aBO) .TO.nZ a, :is(.aeN, .aBO) .TO.nZ .bsU,
:is(.aeN, .aBO) .ain .nU, :is(.aeN, .aBO) .ain a, :is(.aeN, .aBO) .ain .bsU {
    color: var(--gt-accent) !important;
    font-weight: 600 !important;
}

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
:root[data-gt-mode="dark"] .asa, :root[data-gt-mode="dark"] .T-I-J3,
:root[data-gt-mode="dark"] :is(.aeN, .aBO) .qj, :root[data-gt-mode="dark"] .aio .qj,
:root[data-gt-mode="dark"] .T-KT:not(.T-KT-Jp) {
    filter: invert(0.85) !important;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) .asa, :root:not([data-gt-mode="light"]) .T-I-J3,
    :root:not([data-gt-mode="light"]) :is(.aeN, .aBO) .qj, :root:not([data-gt-mode="light"]) .aio .qj,
    :root:not([data-gt-mode="light"]) .T-KT:not(.T-KT-Jp) {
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

    // GM_addStyle is fine at document-start: Tampermonkey queues the sheet until
    // the document has somewhere to put it.
    GM_addStyle(isPicker ? pickerCss : css);

    // <html> may not exist yet at document-start; set the mode attribute as soon as it does.
    if (!applyMode()) {
        const observer = new MutationObserver(() => {
            if (applyMode()) observer.disconnect();
        });
        observer.observe(document, { childList: true });
    }
})();
