// A small Python tokenizer for syntax highlighting (no dependencies).
// tokenizeLines(source) -> [[{t, v}, ...], ...]  one array of tokens per line.
// Token types: k keyword, s string, n number, c comment, f builtin/function call,
//              d decorator, o operator/punctuation, p prompt (>>> / ...), x plain.

const KEYWORDS = new Set(
  ('False None True and as assert async await break class continue def del elif else except finally for from ' +
    'global if import in is lambda nonlocal not or pass raise return try while with yield match case type').split(' '),
);
const BUILTINS = new Set(
  ('print input len range int float str bool list dict set tuple type isinstance open sum min max abs round ' +
    'sorted reversed enumerate zip map filter any all id repr super object iter next format chr ord hex bin ' +
    'divmod pow hash callable getattr setattr hasattr vars dir help exec eval compile self cls').split(' '),
);

const RE = {
  space: /^[ \t]+/,
  comment: /^#[^\n]*/,
  prompt: /^(>>>|\.\.\.)(?= |$)/,
  string: /^(?:[rRbBuUfF]{0,2})("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/,
  number: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?j?)/,
  name: /^[A-Za-z_À-￿][\wÀ-￿]*/,
  deco: /^@[A-Za-z_][\w.]*/,
  op: /^(?:\*\*=?|\/\/=?|->|:=|==|!=|<=|>=|<<=?|>>=?|[-+*/%&|^~<>=!]=?|[()[\]{}.,:;@])/,
};

export function tokenize(src) {
  const out = [];
  let s = String(src ?? '');
  let lineStart = true;
  while (s.length) {
    let m;
    if (s[0] === '\n') { out.push({ t: 'nl', v: '\n' }); s = s.slice(1); lineStart = true; continue; }
    if ((m = RE.space.exec(s))) { out.push({ t: 'x', v: m[0] }); s = s.slice(m[0].length); continue; }
    if (lineStart && (m = RE.prompt.exec(s))) { out.push({ t: 'p', v: m[0] }); s = s.slice(m[0].length); lineStart = false; continue; }
    lineStart = false;
    if ((m = RE.comment.exec(s))) { out.push({ t: 'c', v: m[0] }); }
    else if ((m = RE.string.exec(s))) { out.push({ t: 's', v: m[0] }); }
    else if ((m = RE.deco.exec(s)) && (out.length === 0 || /\n|^\s*$/.test(out[out.length - 1].v))) { out.push({ t: 'd', v: m[0] }); }
    else if ((m = RE.number.exec(s)) && /\d/.test(m[0][0] === '.' ? m[0][1] || '' : m[0][0])) { out.push({ t: 'n', v: m[0] }); }
    else if ((m = RE.name.exec(s))) {
      const v = m[0];
      const next = s.slice(v.length).match(/^\s*\(/);
      const prev = out.filter((t) => t.t !== 'x').slice(-1)[0];
      let t = 'x';
      if (KEYWORDS.has(v)) t = 'k';
      else if (prev && prev.t === 'k' && (prev.v === 'def' || prev.v === 'class')) t = 'f';
      else if (BUILTINS.has(v) || next) t = 'f';
      out.push({ t, v });
    } else if ((m = RE.op.exec(s))) { out.push({ t: 'o', v: m[0] }); }
    else { m = [s[0]]; out.push({ t: 'x', v: s[0] }); }
    s = s.slice(m[0].length);
  }
  return out;
}

/** Tokenize and split into lines (multi-line strings are split across lines). */
export function tokenizeLines(src) {
  const lines = [[]];
  for (const tok of tokenize(src)) {
    if (tok.t === 'nl') { lines.push([]); continue; }
    const parts = tok.v.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ t: tok.t, v: part });
    });
  }
  return lines;
}
