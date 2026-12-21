/* eslint-env worker */
// Web Worker that hosts Pyodide (real CPython compiled to WebAssembly).
// Classic worker so it can importScripts() the official CDN build.
// Messages in:  {type:'init', indexURL, tracer}   {type:'run', id, code, stdin, mode, maxSteps}
// Messages out: {type:'ready', version}  {type:'progress', text}  {type:'stdout', id, text}
//               {type:'result', id, json}  {type:'fatal', message}
let py = null;
let runFn = null;

async function init({ indexURL, tracer }) {
  try {
    self.postMessage({ type: 'progress', text: 'Downloading Python…' });
    importScripts(`${indexURL}pyodide.js`);
    py = await self.loadPyodide({ indexURL });
    self.postMessage({ type: 'progress', text: 'Starting Python…' });
    py.runPython(tracer);
    runFn = py.globals.get('pg_run');
    const version = py.runPython('import sys; sys.version.split()[0]');
    self.postMessage({ type: 'ready', version });
  } catch (err) {
    self.postMessage({ type: 'fatal', message: String(err && err.message ? err.message : err) });
  }
}

function run({ id, code, stdin, mode, maxSteps }) {
  const emit = (text) => self.postMessage({ type: 'stdout', id, text });
  let json;
  try {
    json = runFn(code, stdin, mode, maxSteps, emit);
  } catch (err) {
    json = JSON.stringify({ events: [], out: '', limit: false, error: { type: 'InternalError', msg: String(err && err.message ? err.message : err), line: null, tb: String(err) } });
  }
  self.postMessage({ type: 'result', id, json });
}

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'init') init(msg);
  else if (msg.type === 'run') run(msg);
};
