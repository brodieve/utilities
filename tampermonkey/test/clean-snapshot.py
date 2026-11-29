#!/usr/bin/env python3
"""Strip a saved Gmail page down to markup + styles for render.js.

    python3 -I tampermonkey/test/clean-snapshot.py saved.html clean.html

Removes <script>, <noscript>, <iframe>, inline on* handlers and any copy of
this theme that was running when the page was saved. It does NOT remove
personal data: names, addresses, subjects and message text stay in the
markup. Keep snapshots out of the repo (tampermonkey/test/snapshots/ is
gitignored) and prefer saving from a test account.
"""
import re
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8', errors='replace').read()
for tag in ('script', 'noscript', 'iframe'):
    s = re.sub(rf'<{tag}\b[^>]*>.*?</{tag}>', '', s, flags=re.S | re.I)
    s = re.sub(rf'<{tag}\b[^>]*/?>', '', s, flags=re.I)
s = re.sub(r'\son[a-z]+="[^"]*"', '', s)
# A copy of the theme injected by Tampermonkey when the page was saved.
s = re.sub(r'<style>(?:(?!</style>).)*--gt-bg(?:(?!</style>).)*</style>', '', s, flags=re.S)
s = re.sub(r'\s*data-gt-(?:mode|body)="[^"]*"', '', s)
# Protocol-relative URLs don't resolve from file://.
s = re.sub(r'((?:src|srcset|href)=")//', r'\1https://', s)
open(dst, 'w', encoding='utf-8').write(s)
print(f'{src} -> {dst}: {len(s):,} bytes, {s.count("<script")} scripts left')
