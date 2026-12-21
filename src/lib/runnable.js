// Is a lesson code snippet a complete program worth opening in the playground?
// Fragments (`…`, `...` placeholders, `<condition>`), shell transcripts, tracebacks and
// snippets that start indented or end with an open block are skipped.
export function isRunnable(code) {
  const src = String(code ?? '').replace(/\s+$/, '');
  if (!src.trim()) return false;
  const lines = src.split('\n');
  const first = lines.find((l) => l.trim()) ?? '';
  if (/^\s/.test(first)) return false;
  if (lines.some((l) => /…/.test(l.replace(/#.*$/, '')))) return false;
  if (lines.some((l) => l.trim() === '...' || /^(>>>|\$) /.test(l) || /^Traceback/.test(l))) return false;
  if (lines.some((l) => /^[^#'"]*<[a-z][a-z_ ]*>/i.test(l))) return false;
  if (/:\s*(#.*)?$/.test(lines[lines.length - 1])) return false;
  return true;
}
