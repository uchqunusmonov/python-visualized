// Markdown-lite for lesson text: **bold**, *italic*, `code`, [link](url).
const RE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;

export function Md({ text }) {
  const parts = String(text ?? '').split(RE);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
      if (m) return <a key={i} href={m[2]} target={m[2].startsWith('#') ? undefined : '_blank'} rel="noreferrer">{m[1]}</a>;
    }
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return p;
  });
}
