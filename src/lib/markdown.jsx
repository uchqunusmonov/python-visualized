// Markdown-lite for lesson text: **bold**, *italic*, `code`, [link](url).
// Bold, italic and link text may contain the other marks: **bold with `code` inside**.
const CODE = '`[^`]+`';
const RE = new RegExp(
  `(${CODE}|\\*\\*(?:${CODE}|[^*])+?\\*\\*|\\*[^*\\s](?:${CODE}|[^*])*?\\*|\\[(?:${CODE}|[^\\]])+\\]\\([^)]+\\))`,
  'g',
);

function render(text, key = '') {
  const parts = String(text ?? '').split(RE);
  return parts.map((p, i) => {
    const k = key + i;
    if (!p) return null;
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1) return <code key={k}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={k}>{render(p.slice(2, -2), k + '.')}</strong>;
    if (p.startsWith('[')) {
      const m = /^\[(.+)\]\(([^)]+)\)$/.exec(p);
      if (m) return <a key={k} href={m[2]} target={m[2].startsWith('#') ? undefined : '_blank'} rel="noreferrer">{render(m[1], k + '.')}</a>;
    }
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={k}>{render(p.slice(1, -1), k + '.')}</em>;
    return p;
  });
}

export function Md({ text }) {
  return render(text);
}
