// Run gmail-theme.user.js in a sandbox with Tampermonkey's API stubbed and
// return the stylesheet it injects, as it would on the given page.
//
//   const loadCss = require('./load-css');
//   loadCss();                                         // Gmail
//   loadCss({ href: 'https://docs.google.com/picker/v2/', referrer: 'https://mail.google.com/' });
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SCRIPT = path.join(__dirname, '..', 'gmail-theme.user.js');

module.exports = function loadCss({ href = 'https://mail.google.com/mail/u/0/', referrer = '', framed = false } = {}) {
    const sheets = [];
    const win = {};
    win.self = win;
    win.top = framed ? {} : win;
    const sandbox = {
        window: win,
        location: new URL(href),
        document: { referrer, documentElement: null },
        MutationObserver: class { observe() {} disconnect() {} },
        GM_addStyle: (text) => sheets.push(text),
        GM_getValue: (_k, d) => d,
        GM_setValue: () => {},
        GM_registerMenuCommand: () => {},
        GM_addValueChangeListener: () => {},
    };
    vm.runInNewContext(fs.readFileSync(SCRIPT, 'utf8'), sandbox, { filename: SCRIPT });
    return sheets.join('\n');
};
