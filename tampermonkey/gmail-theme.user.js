// ==UserScript==
// @name         Gmail theme
// @namespace    https://github.com/brodieve/utilities
// @version      1.2.0
// @description  CSS-only theme for Gmail cool blue-grey neutrals, blue accent, auto light/dark.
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

// GM_addStyle (rather than a plain <style> with @grant none) gets past Gmail's
// CSP; GM_getValue/GM_setValue/GM_registerMenuCommand back the light/dark menu.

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
    --gt-bg:            #f3f5f9;
    --gt-surface:       #f9fafc;
    --gt-raised:        #ffffff;
    --gt-hover:         #e9edf3;
    --gt-selected:      #dfe9fd;
    --gt-border:        #dde2ea;
    --gt-text:          #111827;
    --gt-text-2:        #374151;
    --gt-muted:         #6b7280;
    --gt-accent:        #2563eb;
    --gt-accent-hover:  #1d4ed8;
    --gt-on-accent:     #ffffff;
    --gt-accent-soft:   rgba(37, 99,
