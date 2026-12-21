export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <div>
        <b>Python Visualized</b> — How Python works, drawn step by step.
        <br />
        Use ← → to move between steps, Space to pause an animation, ⌘K to search.
      </div>
      <div style={{ maxWidth: 520 }}>
        Course content is adapted from the{' '}
        <a href="https://programming-26.mooc.fi/" target="_blank" rel="noreferrer">
          MOOC.fi Python Programming course
        </a>{' '}
        by the University of Helsinki (
        <a href="https://github.com/rage/programming-26" target="_blank" rel="noreferrer">
          source
        </a>
        ), licensed under{' '}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noreferrer">
          CC BY-NC-SA 4.0
        </a>
        . This adaptation is shared under the same license.
      </div>
    </footer>
  );
}
