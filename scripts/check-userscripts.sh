#!/usr/bin/env bash
# Policy check for userscripts that run on sensitive origins.
#
# Tampermonkey auto-updates these from raw.githubusercontent.com/.../main, so
# anything merged to main executes in the browser on the next update check.
# For scripts on origins like Gmail, that makes main a path to the user's mail.
# This check keeps those scripts style-only so a bad merge can't quietly turn
# a theme into an exfiltration tool.
#
# Usage: scripts/check-userscripts.sh [file ...]   (defaults to SENSITIVE below)
set -euo pipefail

cd "$(dirname "$0")/.."

SENSITIVE=(
    tampermonkey/gmail-theme.user.js
)

ALLOWED_GRANTS='^(GM_addStyle|GM_getValue|GM_setValue|GM_registerMenuCommand)$'
ALLOWED_MATCH='^https://mail\.google\.com/\*$'

# Metadata keys that pull in remote code/data or widen network reach.
FORBIDDEN_META='^// @(require|resource|connect|include|exclude-match|inject-into|sandbox)\b'

# JS APIs with no business in a theme: network, code-eval, HTML sinks, navigation,
# reading page content, cross-window messaging.
FORBIDDEN_JS='\b(fetch|XMLHttpRequest|GM_xmlhttpRequest|GM\.xmlHttpRequest|GM_download|GM_openInTab|GM_setClipboard|GM_getResourceText|GM_getResourceURL|GM_cookie|GM_webRequest|unsafeWindow|WebSocket|EventSource|sendBeacon|RTCPeerConnection|eval|Function|setTimeout|setInterval|importScripts|postMessage|BroadcastChannel|innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|DOMParser|innerText|textContent|querySelector|querySelectorAll|getElementById|getElementsBy[A-Za-z]+|cookie|localStorage|sessionStorage|indexedDB|open|location|import|Worker|Image|createElement|src|href|action)\b'

# CSS features that make network requests. With attribute selectors these leak
# page content (CSS exfiltration) without running any JavaScript.
FORBIDDEN_CSS='(url[[:space:]]*\(|@import|image-set[[:space:]]*\(|@font-face|src[[:space:]]*:)'

fail=0
err() { echo "::error file=$1::$2"; fail=1; }

files=("$@")
[[ ${#files[@]} -eq 0 ]] && files=("${SENSITIVE[@]}")

for f in "${files[@]}"; do
    if [[ ! -f $f ]]; then err "$f" "file not found"; continue; fi

    header=$(sed -n '1,/==\/UserScript==/p' "$f")
    body=$(sed '1,/==\/UserScript==/d' "$f")

    if ! grep -q '==/UserScript==' <<<"$header"; then
        err "$f" "missing ==UserScript== metadata block"; continue
    fi

    # --- metadata ---
    if grep -En "$FORBIDDEN_META" <<<"$header"; then
        err "$f" "forbidden metadata key (remote code, network or scope widening)"
    fi

    if grep -Eq '^// @grant[[:space:]]+none\b' <<<"$header"; then
        err "$f" "@grant none runs in the page context; use explicit grants so it stays sandboxed"
    fi
    while read -r grant; do
        [[ -z $grant ]] && continue
        [[ $grant =~ $ALLOWED_GRANTS ]] || err "$f" "grant not allowed: $grant"
    done < <(sed -nE 's#^// @grant[[:space:]]+([^[:space:]]+).*#\1#p' <<<"$header")

    matches=$(sed -nE 's#^// @match[[:space:]]+([^[:space:]]+).*#\1#p' <<<"$header")
    [[ -z $matches ]] && err "$f" "no @match"
    while read -r m; do
        [[ -z $m ]] && continue
        [[ $m =~ $ALLOWED_MATCH ]] || err "$f" "@match not allowed: $m"
    done <<<"$matches"

    for key in updateURL downloadURL; do
        url=$(sed -nE "s#^// @${key}[[:space:]]+([^[:space:]]+).*#\1#p" <<<"$header")
        expected="https://raw.githubusercontent.com/brodieve/utilities/main/$f"
        [[ $url == "$expected" ]] || err "$f" "@$key must be $expected (got '${url:-none}')"
    done

    grep -Eq '^// @noframes' <<<"$header" || err "$f" "missing @noframes"

    # --- body ---
    # Strip // line comments so the policy notes in the script don't trip the scan.
    # (A crude strip: good enough because the forbidden list errs toward false positives.)
    code=$(sed -E 's#(^|[[:space:]])//.*$##' <<<"$body")

    if hits=$(grep -En "$FORBIDDEN_JS" <<<"$code" | grep -Ev '^\s*[0-9]+:\s*(\*|/\*)'); then
        # Allow the one property this script is meant to set.
        hits=$(grep -Ev 'setAttribute\(.data-gt-mode.' <<<"$hits" || true)
        if [[ -n $hits ]]; then
            echo "$hits"
            err "$f" "forbidden JavaScript API in a sensitive-origin userscript"
        fi
    fi

    if grep -Ein "$FORBIDDEN_CSS" <<<"$code"; then
        err "$f" "CSS that makes network requests (url(), @import, image-set, @font-face) is not allowed"
    fi

    if command -v node >/dev/null; then
        node --check "$f" || err "$f" "JavaScript syntax error"
    fi

    [[ $fail -eq 0 ]] && echo "ok: $f"
done

exit "$fail"
