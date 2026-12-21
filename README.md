# Python Visualized

How Python works, drawn step by step — an interactive course that teaches Python with animated isometric scenes, plus a Playground that runs real Python in the browser (Pyodide) and visualizes frames, objects and references as the code executes.

## Run locally

```sh
npm install
npm run dev      # dev server
npm run check    # validate lesson content
npm run build    # production build into dist/
```

## Project layout

- `src/content/` — chapters and lessons (see `docs/AUTHORING.md`)
- `src/scene/` — isometric SVG scene engine
- `src/playground/` — Pyodide worker, tracer and visualizer
- `docs/` — authoring guide, curriculum plan

## Credits

Course content is adapted from the University of Helsinki MOOC.fi *Python Programming* course
([rage/programming-26](https://github.com/rage/programming-26)), licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The adapted lesson content in this
repository is shared under the same license. Visual style inspired by OS Visualized.
