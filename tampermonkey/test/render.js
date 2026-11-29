#!/usr/bin/env node
// Render a saved Gmail page with the theme applied, without logging in.
//
//   node tampermonkey/test/render.js <saved-gmail.html> [out-dir] [--picker]
//
// The saved page should be stripped of <script>s first (see README). It is
// loaded with JavaScript disabled and every request blocked except Google's
// public static-asset CDN (*.gstatic.com, for icons), so nothing in the
// snapshot runs or reaches Gmail. The theme's CSS is taken by running
// gmail-theme.user.js with Tampermonkey stubbed (load-css.js) and injected,
// and one screenshot is taken per mode: light, dark (dark bodies), dark
// (paper bodies). --picker renders a saved "Select contacts" picker frame
// with the CSS the script injects there instead.
//
// It also reports visible text anywhere on the page whose contrast against its
// effective background is below 4.5:1, which is how the "invisible text"
// bugs show up.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const picker = args.includes('--picker');
const [snapshot, outDir = 'gmail-theme-shots'] = args.filter((a) => a !== '--picker');
if (!snapshot) {
    console.error('usage: render.js <saved-gmail.html> [out-dir] [--picker]');
    process.exit(2);
}

const css = require('./load-css')(picker
    ? { href: 'https://docs.google.com/picker/v2/home', referrer: 'https://mail.google.com/', framed: true }
    : {});

const MODES = [
    { name: 'light', mode: 'light', body: 'dark', scheme: 'light' },
    { name: 'dark', mode: 'dark', body: 'dark', scheme: 'dark' },
    { name: 'dark-paper', mode: 'dark', body: 'paper', scheme: 'dark' },
];

// Runs in the page: find visible text whose contrast is too low.
function lowContrast() {
    const parse = (c) => {
        const m = c.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
        return [r, g, b, a];
    };
    const lum = ([r, g, b]) => {
        const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const bgOf = (el) => {
        for (let e = el; e; e = e.parentElement) {
            const c = parse(getComputedStyle(e).backgroundColor);
            if (c && c[3] > 0.5) return c;
        }
        return [255, 255, 255, 1];
    };
    const filtered = (el) => {
        for (let e = el; e; e = e.parentElement) {
            const f = getComputedStyle(e).filter;
            if (f && f !== 'none') return true;
        }
        return false;
    };
    const out = [];
    const main = [document.body];
    const walker = (root) => document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (const root of main) {
        const w = walker(root);
        for (let n; (n = w.nextNode()); ) {
            const t = n.textContent.trim();
            const el = n.parentElement;
            if (!t || !el || seen.has(el)) continue;
            seen.add(el);
            const r = el.getBoundingClientRect();
            const st = getComputedStyle(el);
            if (!r.width || !r.height || st.visibility === 'hidden' || +st.opacity === 0) continue;
            if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
            if (filtered(el)) continue; // inverted bodies: computed colours lie
            const fg = parse(st.color);
            if (!fg) continue;
            const bg = bgOf(el);
            const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
            const ratio = (a + 0.05) / (b + 0.05);
            if (ratio < 4.5) out.push({ ratio: +ratio.toFixed(2), text: t.slice(0, 50), cls: el.className.toString().slice(0, 40), color: st.color, bg: `rgb(${bg.slice(0, 3)})` });
        }
    }
    return out.sort((x, y) => x.ratio - y.ratio);
}

(async () => {
    fs.mkdirSync(outDir, { recursive: true });
    // Chromium ignores HTTPS_PROXY; pass it explicitly where one is set.
    const browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
    let failed = false;
    for (const m of MODES) {
        const ctx = await browser.newContext({
            javaScriptEnabled: false,
            colorScheme: m.scheme,
            viewport: { width: 1600, height: 1000 },
            deviceScaleFactor: 1,
        });
        const page = await ctx.newPage();
        // Public icon/image CDN only (star, nav icons, logos); everything else
        // blocked. gstatic only allows CORS from mail.google.com, and CSS masks
        // (the recoloured arrows) are CORS fetches that would fail from file://,
        // so fetch here and allow any origin.
        await page.route(/^(https?|wss?):/, async (r) => {
            if (!/^https:\/\/([a-z0-9-]+\.)?gstatic\.com\//.test(r.request().url())) return r.abort();
            try {
                const res = await r.fetch();
                await r.fulfill({ response: res, headers: { ...res.headers(), 'access-control-allow-origin': '*' } });
            } catch {
                await r.abort();
            }
        });
        await page.goto('file://' + path.resolve(snapshot), { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        await page.evaluate(({ mode, body }) => {
            document.documentElement.setAttribute('data-gt-mode', mode);
            document.documentElement.setAttribute('data-gt-body', body);
        }, m);
        // addStyleTag waits on in-page JS, which is disabled; insert the sheet directly.
        await page.evaluate((text) => {
            const st = document.createElement('style');
            // No transitions: otherwise screenshots catch colours mid-fade.
            st.textContent = text + '\n*, *::before, *::after { transition: none !important; animation: none !important; }';
            document.head.appendChild(st);
        }, css);
        await page.waitForTimeout(2000); // let icons/masks load
        const file = path.join(outDir, `${m.name}.png`);
        await page.screenshot({ path: file });
        const low = await page.evaluate(lowContrast);
        console.log(`\n== ${m.name}: ${file} — ${low.length} low-contrast text element(s)`);
        for (const l of low.slice(0, 25)) console.log(`  ${l.ratio}:1  "${l.text}"  .${l.cls}  ${l.color} on ${l.bg}`);
        if (low.length) failed = true;
        await ctx.close();
    }
    await browser.close();
    process.exitCode = failed ? 1 : 0;
})();
