/**
 * ============================================================
 *  utils/highlight.js — Chhota sa syntax highlighter (bina library)
 * ============================================================
 *  Code ki string ko "tokens" me todta hai: keyword, string, number,
 *  comment, function name, property, punctuation...
 *  Har token ko ek CSS class milti hai (index.css → .tok-kw, .tok-str ...)
 *  aur wahi uska rang decide karti hai.
 *
 *  Kaise kaam karta hai: ek bada regex jisme har token-type ka
 *  ek "named group" hai. String pe left se right chalte hain, jo group
 *  match hua wahi token ka type.
 * ============================================================
 */

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "new",
  "class", "export", "default", "import", "from", "async", "await", "this", "of", "in",
  "echo", "then", "fi", "do", "done",
]);
const LITERALS = new Set(["true", "false", "null", "undefined"]);

// Order zaroori hai: comment pehle (warna "//" ko punctuation samajh lega), phir strings...
const TOKEN_RE = new RegExp(
  [
    String.raw`(?<com>\/\/[^\n]*|#[^\n]*)`, // // comment ya # comment (bash)
    String.raw`(?<str>"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|\x60[^\x60]*\x60?)`, // "..." '...' `...` (adhoori bhi — typing ke waqt)
    String.raw`(?<num>\b\d+(?:\.\d+)?\b)`, // 42, 8.4
    String.raw`(?<word>[A-Za-z_$][\w$]*)`, // koi bhi naam
    String.raw`(?<punc>[{}()[\];,.:=+\-*/<>!&|?])`, // symbols
    String.raw`(?<space>\s+)`, // khali jagah / new line
    String.raw`(?<other>.)`, // baaki kuch bhi
  ].join("|"),
  "gs",
);

/**
 * @param {string} code
 * @returns {{type: string, value: string}[]}  type = kw|str|num|fn|prop|com|punc|plain
 */
export function tokenize(code) {
  const tokens = [];
  TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = TOKEN_RE.exec(code))) {
    const g = m.groups;
    const value = m[0];
    let type = "plain";

    if (g.com) type = "com";
    else if (g.str) {
      // Object ki key "name": → property (JSON me keys strings hoti hain)
      type = /^\s*:/.test(code.slice(TOKEN_RE.lastIndex)) ? "prop" : "str";
    } else if (g.num) type = "num";
    else if (g.word) {
      const rest = code.slice(TOKEN_RE.lastIndex);
      if (KEYWORDS.has(value)) type = "kw";
      else if (LITERALS.has(value)) type = "num";
      else if (/^\s*\(/.test(rest)) type = "fn"; // naam ke baad "(" → function
      else if (/^\s*:/.test(rest)) type = "prop"; // naam ke baad ":" → object key
    } else if (g.punc) type = "punc";

    // Same type ke lagatar tokens jod do (kam <span> = fast render)
    const last = tokens[tokens.length - 1];
    if (last && last.type === type && (type === "plain" || type === "punc")) last.value += value;
    else tokens.push({ type, value });
  }
  return tokens;
}
