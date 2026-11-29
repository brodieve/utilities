// ==UserScript==
// @name         Gmail theme
// @namespace    https://github.com/brodieve/utilities
// @version      1.0.0
// @description  CSS-only theme for Gmail in Claude's palette: warm neutrals, clay accent, auto light/dark.
// @author       Brodie
// @homepageURL  https://github.com/brodieve/utilities
// @supportURL   https://github.com/brodieve/utilities/issues
// @downloadURL  https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @updateURL    https://raw.githubusercontent.com/brodieve/utilities/main/tampermonkey/gmail-theme.user.js
// @icon         https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico
// @match        https://mail.google.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

// SECURITY POLICY (enforced by scripts/check-userscripts.sh in CI)
// This runs on mail.google.com, so whoever can push to main can read your mail.
// Keep it style-only:
//   - no @require, @resource or @connect; no network or eval APIs of any kind
//   - grants limited to GM_addStyle, GM_getValue, GM_setValue, GM_registerMenuCommand
//   - no url(), @import, image-set() or @font-face in the CSS: attribute
//     selectors + url() can exfiltrate page content without any JavaScript
//   - never read page content; only add a <style> and set one attribute on <html>
// Using @grant (not `none`) runs the script in Tampermonkey's sandbox, isolated
// from Gmail's page JavaScript, and GM_addStyle is not subject to the page CSP.

(function () {
    'use strict';

    // ---------- settings (stored by Tampermonkey, not in Gmail's localStorage) ----------
    const MODES = ['auto', 'light', 'dark'];
    let mode = GM_getValue('mode', 'auto');
    if (!MODES.includes(mode)) mode = 'auto';

    const applyMode = () => {
        const root = document.documentElement;
        if (root) root.setAttribute('data-gt-mode', mode);
        return !!root;
    };

    GM_registerMenuCommand('Gmail theme: cycle auto / light / dark', () => {
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        GM_setValue('mode', mode);
        applyMode();
    });

    const css = `
/* ======================================================================
   Palette. Edit these and nothing else for most changes.
   ====================================================================== */
:root {
    --gt-bg:            #f5f4ee;
    --gt-surface:       #faf9f5;
    --gt-raised:        #ffffff;
    --gt-hover:         #ecebe4;
    --gt-selected:      #f3e3dc;
    --gt-border:        #e3e1d8;
    --gt-text:          #1f1e1d;
    --gt-text-2:        #3d3d3a;
    --gt-muted:         #73726c;
    --gt-accent:        #c96442;
    --gt-accent-hover:  #b5583a;
    --gt-on-accent:     #ffffff;
    --gt-accent-soft:   rgba(201, 100, 66, 0.14);
    --gt-paper:         #ffffff;
    --gt-radius:        12px;
}

/* Dark values: applied for mode=dark, and for mode=auto when the OS is dark. */
:root[data-gt-mode="dark"] {
    color-scheme: dark;
    --gt-bg:            #1f1e1d;
    --gt-surface:       #262624;
    --gt-raised:        #30302e;
    --gt-hover:         #353532;
    --gt-selected:      #3f2f28;
    --gt-border:        #3d3d3a;
    --gt-text:          #f5f4ee;
    --gt-text-2:        #c9c5bb;
    --gt-muted:         #8f8b81;
    --gt-accent:        #d97757;
    --gt-accent-hover:  #e0906f;
    --gt-on-accent:     #1f1e1d;
    --gt-accent-soft:   rgba(217, 119, 87, 0.20);
    --gt-paper:         #faf9f5;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) {
        color-scheme: dark;
        --gt-bg:            #1f1e1d;
        --gt-surface:       #262624;
        --gt-raised:        #30302e;
        --gt-hover:         #353532;
        --gt-selected:      #3f2f28;
        --gt-border:        #3d3d3a;
        --gt-text:          #f5f4ee;
        --gt-text-2:        #c9c5bb;
        --gt-muted:         #8f8b81;
        --gt-accent:        #d97757;
        --gt-accent-hover:  #e0906f;
        --gt-on-accent:     #1f1e1d;
        --gt-accent-soft:   rgba(217, 119, 87, 0.20);
        --gt-paper:         #faf9f5;
    }
}

/* ======================================================================
   Layer 1: remap Gmail's Material 3 tokens. Gmail's class names are
   minified and churn; these token names are far more stable, so most of
   the UI follows the palette even when the selectors below go stale.
   ====================================================================== */
html, body, [role="main"], [role="navigation"], [role="banner"], [role="dialog"] {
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
}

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
header[role="banner"], [role="banner"] {
    background: var(--gt-bg) !important;
}
form[role="search"] {
    background: var(--gt-surface) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 999px !important;
    box-shadow: none !important;
}
form[role="search"]:focus-within {
    background: var(--gt-raised) !important;
    border-color: var(--gt-accent) !important;
    box-shadow: 0 0 0 3px var(--gt-accent-soft) !important;
}
form[role="search"] input { color: var(--gt-text) !important; }

/* ---------- left nav ---------- */
[role="navigation"], .aeN {
    background: transparent !important;
}
[role="navigation"] a, .aeN .nU, .aeN .bsU { color: var(--gt-text-2) !important; }
.aeN .TO:hover, .aeN .aim:hover .TO { background: var(--gt-hover) !important; }
.aeN .TO.nZ, .aeN .ain .TO {
    background: var(--gt-selected) !important;
}
.aeN .TO.nZ .nU, .aeN .TO.nZ a, .aeN .TO.nZ .bsU,
.aeN .ain .nU, .aeN .ain a, .aeN .ain .bsU {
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

/* Email bodies are arbitrary sender HTML with hard-coded light-mode colours.
   Recolouring them breaks a lot of mail, so in dark mode they sit on a light
   "paper" card instead of being inverted. */
.a3s {
    background: var(--gt-paper) !important;
    color: #1f1e1d !important;
    border-radius: 10px !important;
    padding: 16px !important;
}
.a3s a { color: #a8492b !important; }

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
[role="dialog"] .aDh, .nH.Hd .aYF, .AD {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
}
.nH.Hd .aYF, .nH.Hd .l.o .aDg { background: var(--gt-hover) !important; } /* title bar */
.nH.Hd input, .nH.Hd .Am, .nH.Hd .aoT {
    background: transparent !important;
    color: var(--gt-text) !important;
}
.T-I.J-J5-Ji.aoO {                                                 /* Send */
    background: var(--gt-accent) !important;
    color: var(--gt-on-accent) !important;
    border-radius: 999px 0 0 999px !important;
}
.T-I.J-J5-Ji.hG { background: var(--gt-accent-hover) !important; } /* send options */

/* ---------- menus, popovers, tooltips ---------- */
[role="menu"], [role="listbox"], .J-M, .ajA, .aSs {
    background: var(--gt-raised) !important;
    color: var(--gt-text) !important;
    border: 1px solid var(--gt-border) !important;
    border-radius: 10px !important;
}
[role="menuitem"], [role="menuitemcheckbox"], [role="option"], .J-N {
    color: var(--gt-text) !important;
}
[role="menuitem"]:hover, [role="option"]:hover, .J-N-JT { background: var(--gt-hover) !important; }

/* ---------- side panel (Calendar/Keep/Tasks rail) ---------- */
.bAw, .brC-aT5-aOt-Jw, .bse-bvF-I { background: var(--gt-bg) !important; }

/* ---------- icons ---------- */
/* Gmail's monochrome icons are dark glyphs on light. In dark mode lift them. */
:root[data-gt-mode="dark"] .asa, :root[data-gt-mode="dark"] .T-I-J3,
:root[data-gt-mode="dark"] .aeN .qj, :root[data-gt-mode="dark"] .aio .qj {
    filter: invert(0.85) !important;
}
@media (prefers-color-scheme: dark) {
    :root:not([data-gt-mode="light"]) .asa, :root:not([data-gt-mode="light"]) .T-I-J3,
    :root:not([data-gt-mode="light"]) .aeN .qj, :root:not([data-gt-mode="light"]) .aio .qj {
        filter: invert(0.85) !important;
    }
}

/* ---------- scrollbars ---------- */
* { scrollbar-color: var(--gt-border) transparent; }
`;

    // GM_addStyle is fine at document-start: Tampermonkey queues the sheet until
    // the document has somewhere to put it.
    GM_addStyle(css);

    // <html> may not exist yet at document-start; set the mode attribute as soon as it does.
    if (!applyMode()) {
        const observer = new MutationObserver(() => {
            if (applyMode()) observer.disconnect();
        });
        observer.observe(document, { childList: true });
    }
})();
