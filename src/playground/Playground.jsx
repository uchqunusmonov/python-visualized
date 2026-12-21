// Playground — placeholder. Another agent owns this folder: replace the body of
// <Playground/> with the real thing. It is rendered inside the app shell's main
// area (grid-area: main) whenever the route is #/playground.
import Icon from '../components/Icon.jsx';

export default function Playground({ theme }) {
  return (
    <main className="page" data-theme-hint={theme}>
      <h1>Playground</h1>
      <p>Write a few lines of Python and watch how names, objects and frames change as it runs.</p>
      <div className="placeholder">
        <Icon name="play" size={34} />
        <b>The playground is on its way</b>
        <span>Meanwhile, the Tutorials tab walks through every idea step by step.</span>
      </div>
    </main>
  );
}
