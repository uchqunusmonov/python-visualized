# Python Visualized — playground tracer.
# Loaded once into Pyodide (inside the Web Worker). JS calls
#     pg_run(code, stdin, mode, max_steps, emit) -> JSON string
# mode 'run'   : execute normally, stream stdout through emit(text)
# mode 'trace' : execute under sys.settrace and record a snapshot per event
#
# Snapshot ("event") shape, all JSON-safe:
#   { ev: 'call'|'line'|'return'|'exception'|'unwind', line, func,
#     stack: [{ key, name, vars: [[name, ref]], ret?: ref }],   # oldest first
#     heap:  { id: obj },  out: stdout so far,  exc?: {type, msg} }
# ref  = ['R', id]               a reference to a heap object
#      | ['P', type, repr]       a primitive shown inline (only inside containers)
# obj  = {k:'prim', t, v} | {k:'list'|'tuple'|'set', t, items:[ref], more}
#      | {k:'dict', t, items:[[ref, ref]], more} | {k:'func', t, name, params, user}
#      | {k:'class', t, name, attrs:[[name, ref]]} | {k:'inst', t, attrs:[[name, ref]]}
#      | {k:'other', t, v}

import builtins as _builtins
import json as _json
import sys as _sys
import types as _types

FILENAME = 'main.py'
MAX_STR = 120
MAX_ITEMS = 30
MAX_OBJS = 250
MAX_OUT = 20000

_PRIMS = (int, float, complex, str, bool, type(None))
_SEQ_KIND = {list: 'list', tuple: 'tuple', set: 'set', frozenset: 'set'}


class StepLimit(BaseException):
    """Raised from the tracer when the step cap is reached (BaseException so `except Exception` won't swallow it)."""


class _Out:
    def __init__(self, emit=None):
        self.text = ''
        self.total = 0
        self.emit = emit

    def write(self, s):
        s = str(s)
        room = MAX_OUT - self.total
        self.total += len(s)
        if room > 0:
            chunk = s[:room]
            if len(s) > room:
                chunk += '\n… output truncated'
            self.text += chunk
            if self.emit is not None:
                self.emit(chunk)
        return len(s)

    def flush(self):
        pass

    def isatty(self):
        return False


def _short(s):
    return s if len(s) <= MAX_STR else s[: MAX_STR - 1] + '…'


def _safe_repr(v):
    try:
        return _short(repr(v))
    except BaseException as e:  # user __repr__ may raise
        return '<%s object (repr failed: %s)>' % (type(v).__name__, type(e).__name__)


def _is_prim(v):
    return type(v) in _PRIMS


def _user_code(fn):
    code = getattr(fn, '__code__', None)
    return code is not None and code.co_filename == FILENAME


class _Heap:
    def __init__(self):
        self.objs = {}
        self.queue = []

    def ref(self, v):
        key = str(id(v))
        if key not in self.objs and len(self.objs) < MAX_OBJS:
            self.objs[key] = None
            self.queue.append(v)
        return ['R', key]

    def elem(self, v):
        if _is_prim(v):
            return ['P', type(v).__name__, _safe_repr(v)]
        return self.ref(v)

    def drain(self):
        while self.queue:
            v = self.queue.pop(0)
            self.objs[str(id(v))] = self.describe(v)
        # objects cut off by MAX_OBJS stay out; refs to them are rendered as "…" in the UI
        return {k: o for k, o in self.objs.items() if o is not None}

    def describe(self, v):
        t = type(v)
        if _is_prim(v):
            return {'k': 'prim', 't': t.__name__, 'v': _safe_repr(v)}
        if t in _SEQ_KIND:
            items = list(v)
            out = {'k': _SEQ_KIND[t], 't': t.__name__, 'items': [self.elem(x) for x in items[:MAX_ITEMS]]}
            if len(items) > MAX_ITEMS:
                out['more'] = len(items) - MAX_ITEMS
            return out
        if t is dict:
            items = list(v.items())
            out = {'k': 'dict', 't': 'dict', 'items': [[self.elem(a), self.elem(b)] for a, b in items[:MAX_ITEMS]]}
            if len(items) > MAX_ITEMS:
                out['more'] = len(items) - MAX_ITEMS
            return out
        if isinstance(v, _types.FunctionType):
            c = v.__code__
            params = list(c.co_varnames[: c.co_argcount + c.co_kwonlyargcount])
            if c.co_flags & 0x04:
                params.insert(c.co_argcount, '*' + c.co_varnames[c.co_argcount + c.co_kwonlyargcount])
            return {'k': 'func', 't': 'function', 'name': v.__qualname__, 'params': ', '.join(params), 'user': _user_code(v)}
        if isinstance(v, (_types.BuiltinFunctionType, _types.MethodType, _types.BuiltinMethodType)):
            return {'k': 'func', 't': t.__name__, 'name': getattr(v, '__qualname__', getattr(v, '__name__', '?')), 'params': '…', 'user': False}
        if isinstance(v, type):
            attrs = [[k, self.elem(a)] for k, a in vars(v).items() if not k.startswith('__')][:MAX_ITEMS]
            return {'k': 'class', 't': 'type', 'name': v.__name__, 'attrs': attrs}
        if isinstance(v, _types.ModuleType):
            return {'k': 'other', 't': 'module', 'v': v.__name__}
        d = getattr(v, '__dict__', None)
        if isinstance(d, dict) and t.__module__ == '__main__':
            attrs = [[k, self.elem(a)] for k, a in list(d.items())[:MAX_ITEMS]]
            return {'k': 'inst', 't': t.__name__, 'attrs': attrs}
        return {'k': 'other', 't': t.__name__, 'v': _safe_repr(v)}


def _keep_global(name, value):
    return not name.startswith('__') and not isinstance(value, _types.ModuleType)


def _format_error(e, source_lines):
    tb = e.__traceback__
    frames = []
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == FILENAME:
            frames.append((tb.tb_lineno, tb.tb_frame.f_code.co_name))
        tb = tb.tb_next
    lines = ['Traceback (most recent call last):'] if frames else []
    for ln, fn in frames:
        lines.append('  File "%s", line %d, in %s' % (FILENAME, ln, fn))
        if 0 < ln <= len(source_lines):
            lines.append('    ' + source_lines[ln - 1].strip())
    msg = str(e)
    lines.append('%s: %s' % (type(e).__name__, msg) if msg else type(e).__name__)
    return {
        'type': type(e).__name__,
        'msg': msg,
        'line': frames[-1][0] if frames else None,
        'tb': '\n'.join(lines),
    }


def pg_run(code, stdin='', mode='trace', max_steps=1000, emit=None):
    code = str(code)
    source_lines = code.split('\n')
    out = _Out(emit if mode == 'run' else None)
    result = {'events': [], 'error': None, 'limit': False, 'out': ''}

    try:
        compiled = compile(code, FILENAME, 'exec')
    except SyntaxError as e:
        name = type(e).__name__
        result['error'] = {
            'type': name,
            'msg': e.msg,
            'line': e.lineno,
            'tb': '  File "%s", line %s\n    %s\n%s: %s'
            % (FILENAME, e.lineno, (e.text or '').rstrip('\n').strip(), name, e.msg),
        }
        return _json.dumps(result)

    lines_in = iter(str(stdin).split('\n')) if str(stdin) else iter(())

    def _input(prompt=''):
        out.write(str(prompt))
        try:
            value = next(lines_in)
        except StopIteration:
            raise EOFError('EOF when reading a line (the input box has no more lines)') from None
        out.write(value + '\n')
        return value

    b = dict(vars(_builtins))
    b['input'] = _input
    g = {'__name__': '__main__', '__builtins__': b}

    events = result['events']
    frame_keys = {}
    pending_exc = set()
    counter = [0]

    def key_of(f):
        if f.f_code.co_name == '<module>' and f.f_back is not None and f.f_back.f_code.co_filename != FILENAME:
            return 'global'
        k = frame_keys.get(id(f))
        if k is None:
            counter[0] += 1
            k = frame_keys[id(f)] = '%s#%d' % (f.f_code.co_name, counter[0])
        return k

    def record(frame, ev, arg):
        if len(events) >= max_steps:
            result['limit'] = True
            raise StepLimit()
        chain = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == FILENAME:
                chain.append(f)
            f = f.f_back
        chain.reverse()
        heap = _Heap()
        stack = []
        for f in chain:
            k = key_of(f)
            if k == 'global':
                items = [(n, v) for n, v in list(g.items()) if _keep_global(n, v)]
                name = 'Global frame'
            else:
                items = list(dict(f.f_locals).items())
                name = f.f_code.co_name
            fr = {'key': k, 'name': name, 'vars': [[n, heap.ref(v)] for n, v in items]}
            if f is frame and ev == 'return' and k != 'global':
                fr['ret'] = heap.ref(arg)
            stack.append(fr)
        e = {'ev': ev, 'line': frame.f_lineno, 'func': frame.f_code.co_name, 'stack': stack}
        if ev == 'exception':
            exc = arg[1]
            e['exc'] = {'type': type(exc).__name__, 'msg': _short(str(exc))}
        e['heap'] = heap.drain()
        e['out'] = out.text
        events.append(e)

    def local(frame, ev, arg):
        fid = id(frame)
        if ev == 'line':
            pending_exc.discard(fid)
            record(frame, 'line', arg)
        elif ev == 'exception':
            if isinstance(arg[1], StepLimit):
                return local
            pending_exc.add(fid)
            record(frame, 'exception', arg)
        elif ev == 'return':
            if fid in pending_exc:
                pending_exc.discard(fid)
                record(frame, 'unwind', arg)
            else:
                record(frame, 'return', arg)
            frame_keys.pop(fid, None)
        return local

    def tracer(frame, ev, arg):
        if frame.f_code.co_filename != FILENAME:
            return None
        if ev == 'call' and key_of(frame) != 'global':
            record(frame, 'call', arg)
        return local

    old_out = _sys.stdout
    _sys.stdout = out
    try:
        if mode == 'trace':
            _sys.settrace(tracer)
        try:
            exec(compiled, g)
        finally:
            _sys.settrace(None)
    except StepLimit:
        pass
    except BaseException as e:  # noqa: BLE001 — user code may raise anything, even SystemExit
        if not result['limit']:
            result['error'] = _format_error(e, source_lines)
    finally:
        _sys.stdout = old_out

    result['out'] = out.text
    return _json.dumps(result)
