/**
 * Render/module-time minifiers for inline CSS, inline JS, and HTML markup.
 * Zero external dependencies; runs in Cloudflare Workers with deterministic output.
 */

/** Strips CSS comments and safe redundant whitespace while preserving `calc(a - b)` spaces. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/@media\s+\(/g, '@media(')
    .replace(/:\s+/g, ':')
    .replace(/([:,( ])0+(\.\d+)/g, '$1$2')
    .replace(/([:,( ])0px\b/g, '$10')
    .replace(/#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3\b/g, '#$1$2$3')
    .replace(/;}/g, '}')
    .trim();
}

const JS_PUNCT = new Set(['{', '}', '(', ')', '[', ']', ';', ',', ':', '?', '=', '+', '-', '*', '%', '<', '>', '!', '&', '|', '.']);
const REGEX_PRECEDERS = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '~', '^']);

function isIdentChar(ch: string): boolean {
  if (!ch) return false;
  const c = ch.charCodeAt(0);
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36 || c > 127;
}

/**
 * Strips JS comments and collapses non-string/non-regex whitespace safely.
 * Requires explicit semicolons (no bare ASI reliance across newlines).
 */
export function minifyJs(js: string): string {
  let out = '';
  let i = 0;
  const n = js.length;
  let pendingSpace = false;

  while (i < n) {
    const ch = js[i];

    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      pendingSpace = true;
      i++;
      continue;
    }

    if (ch === '/') {
      const next = js[i + 1];
      if (next === '/') {
        i += 2;
        while (i < n && js[i] !== '\n') i++;
        pendingSpace = true;
        continue;
      }
      if (next === '*') {
        i += 2;
        while (i < n && !(js[i] === '*' && js[i + 1] === '/')) i++;
        i += 2;
        pendingSpace = true;
        continue;
      }
      const prev = out[out.length - 1] || '';
      const endsReturn = out.endsWith('return') && !isIdentChar(out[out.length - 7] || '');
      if (!prev || REGEX_PRECEDERS.has(prev) || endsReturn) {
        if (endsReturn) out += ' ';
        pendingSpace = false;
        out += ch;
        i++;
        let inClass = false;
        while (i < n) {
          const rc = js[i];
          out += rc;
          i++;
          if (rc === '\\' && i < n) {
            out += js[i];
            i++;
          } else if (rc === '[') {
            inClass = true;
          } else if (rc === ']') {
            inClass = false;
          } else if (rc === '/' && !inClass) {
            while (i < n && /[a-z]/i.test(js[i])) {
              out += js[i];
              i++;
            }
            break;
          }
        }
        continue;
      }
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      const prev = out[out.length - 1] || '';
      if (pendingSpace && isIdentChar(prev)) out += ' ';
      pendingSpace = false;
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        const sc = js[i];
        out += sc;
        i++;
        if (sc === '\\' && i < n) {
          out += js[i];
          i++;
        } else if (sc === quote) {
          break;
        }
      }
      continue;
    }

    if (pendingSpace && out.length > 0) {
      const prev = out[out.length - 1];
      const bothIdent = isIdentChar(prev) && isIdentChar(ch);
      const signClash = (prev === '+' && ch === '+') || (prev === '-' && ch === '-');
      if (bothIdent || signClash || (!JS_PUNCT.has(prev) && !JS_PUNCT.has(ch) && prev !== '/' && ch !== '/')) {
        out += ' ';
      }
    }
    pendingSpace = false;
    out += ch;
    i++;
  }

  return out.trim();
}

const BLOCK_TAG =
  'html|head|meta|link|title|style|script|body|header|nav|main|section|article|aside|footer|div|ul|ol|li|figure|figcaption|form|fieldset|label|audio|h[1-6]|p|blockquote|hr|svg|defs|symbol|use|g|path|rect|circle|ellipse|line|polygon|linearGradient|stop|select|option';

const BLOCK_OPEN_BEFORE_RE = new RegExp(`>\\n(?=<\\/?(?:${BLOCK_TAG})\\b)`, 'gi');
const BLOCK_INNER_START_RE = new RegExp(`(<(?:${BLOCK_TAG})(?:\\s[^>]*)?>)\\n`, 'gi');
const BLOCK_INNER_END_RE = new RegExp(`\\n(<\\/(?:${BLOCK_TAG})>)`, 'gi');

/**
 * Strips HTML comments and collapses template indentation while preserving
 * `<style>`, `<script>`, `<textarea>`, and `<pre>` contents verbatim and keeping
 * inline inter-element spaces (`</span> <span>`) intact.
 */
export function compactHtml(html: string): string {
  const stash: string[] = [];
  const token = (idx: number) => `\u0000S${idx}\u0000`;

  const protectedHtml = html.replace(/<(style|script|textarea|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
    const idx = stash.push(match) - 1;
    return token(idx);
  });

  const compacted = protectedHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/[ \t]*\r?\n[ \t]*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/<!DOCTYPE html>\n/i, '<!DOCTYPE html>')
    .replace(BLOCK_OPEN_BEFORE_RE, '>')
    .replace(BLOCK_INNER_START_RE, '$1')
    .replace(BLOCK_INNER_END_RE, '$1')
    .replace(/\n(?=\u0000S\d+\u0000)/g, '')
    .replace(/(\u0000S\d+\u0000)\n/g, '$1')
    .replace(/\n/g, ' ')
    .trim();

  return compacted.replace(/\u0000S(\d+)\u0000/g, (_, idx) => stash[Number(idx)]);
}
