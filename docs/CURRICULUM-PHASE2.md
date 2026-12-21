# Python Visualized — Phase 2 curriculum (chapters 05–13)

Source material: /private/tmp/claude-501/s/869650564301/scratchpad/src/programming-26/data/part-N/*.md (MOOC.fi, CC BY-NC-SA).
Rewrite in our own words; never paste long passages; never reproduce exercises. Lessons marked (new) go beyond
the source course — they explain how Python works underneath, which is this course's differentiator.

Same rules as phase 1 (docs/AUTHORING.md): 4–8 steps, one idea per step, scene changes each step, a looping
animation that SHOWS the idea, last step usually `recap`. CPython 3.12 for all exact details (verify by running).
Keep continuity with chapters 00–04: names are `tag`s pointing at objects, namespaces are `table`s, calls push
`stack` frames, heap objects are `box`es, lists are `cells` of references.

## 05 References, Dicts & Tuples  (part-5)
1. nested-lists — Lists inside Lists  (matrix as a list of row lists, m[r][c] in two hops, row-by-row loops)
2. aliasing-and-copying — Aliases and Copies  (b = a shares one list; a[:] / list(a) / copy() shallow copy; nested lists still shared; copy.deepcopy)
3. mutating-arguments — Functions that Change Their Arguments  (side effects through a shared list; rebinding a parameter vs mutating; returning a new list instead)
4. dictionaries — Dictionaries  (key → value, add/update/get/in/del, iterating keys/items, dicts for structured records)
5. how-dicts-work — How a Dictionary Finds a Key (new)  (hash() → bucket index, compare, collisions/probing, why keys must be immutable/hashable, O(1) average lookup vs list search)
6. tuples-and-unpacking — Tuples and Unpacking  (immutable sequence, packing without parentheses, a, b = b, a, returning several values)
7. sets — Sets (new)  (unique, unordered, hashed like dict keys; in is fast; union/intersection/difference as Venn)

## 06 Files & Errors  (part-6)
1. reading-files — Reading Files  (open → file object with a position cursor; read/readline/for line in f; strip newlines; working directory and paths)
2. csv-files — Processing CSV Data  (split(";"), converting fields, building lists/dicts from rows)
3. writing-files — Writing Files  (modes "w" truncates, "a" appends, write needs "\n"; buffering → data reaches disk on flush/close)
4. with-statement — The with Statement (new)  (context manager protocol __enter__/__exit__, file closed even when an exception happens)
5. exceptions — Handling Exceptions  (try/except jumps; catch specific types; input validation loop; else and finally)
6. raising-exceptions — Raising and Propagating Exceptions  (raise ValueError(...), exception travels up the call stack to a handler, exception hierarchy)
7. scope-legb — Scope: Local, Enclosing, Global, Built-in  (LEGB lookup chain, global keyword, why passing data beats globals)

## 07 Modules & Data  (part-7)
1. modules-and-imports — How import Works (new depth)  (sys.modules cache, finding via sys.path, module executed once → module object namespace; import x vs from x import y)
2. randomness — Randomness  (random.randint/choice/shuffle/sample; pseudo-random generator state; seed reproduces a sequence)
3. dates-and-times — Dates and Times  (datetime objects, timedelta arithmetic, strftime formatting)
4. json-data — Working with JSON  (json.loads/dumps ↔ dicts and lists; reading a JSON file; nested data access)
5. writing-modules — Writing Your Own Modules  (a .py file as a module, __name__ == "__main__", type hints in function signatures)
6. more-features — Handy Python Features  (conditional expression, pass, for…else, default parameters, the mutable-default trap (default evaluated once!), *args and **kwargs)

## 08 Objects & Classes  (part-8)
1. objects-and-methods — Everything Has Methods  (objects bundle data + behaviour; method call obj.m() vs function; types are classes)
2. classes-blueprints — Classes and Instances  (class statement creates a class object; calling it makes instances; each instance has its own __dict__)
3. constructors — The Constructor __init__  (what Person("Ada", 36) does: new empty object, __init__ runs with self = that object, attributes set, object returned)
4. defining-methods — Defining Methods  (self is just the first parameter: obj.m(x) ≡ Class.m(obj, x); bound methods; methods changing state)
5. encapsulation-basics — Keeping Objects Valid  (methods guard invariants: a bank account balance never negative; validating in __init__)
6. printing-objects — Printing Objects  (__str__ vs __repr__, what print() and the REPL call)

## 09 Deeper OOP  (part-9)
1. objects-as-arguments — Objects as Arguments  (passing an object passes a reference; methods taking another instance of the same class)
2. composition — Objects Inside Objects  (attributes referring to other objects, a list of objects as an attribute, None as "no object")
3. attribute-lookup — How Attribute Lookup Works (new)  (obj.x: instance __dict__ first, then the class; methods live on the class; shadowing a class attribute)
4. private-and-properties — Private Attributes and Properties  (convention _x, name mangling __x → _Class__x, @property getters/setters)
5. class-attributes — Class Attributes and Class Methods  (shared counters on the class object, @classmethod, @staticmethod)

## 10 Inheritance & Design  (part-10)
1. inheritance — Inheritance  (subclass extends a base class, overriding methods, super().__init__)
2. method-resolution — Method Resolution Order (new)  (lookup walks Class.__mro__; isinstance; multiple inheritance briefly)
3. protected-members — Protected Members  (_attr convention for subclasses vs __private mangling)
4. operator-overloading — Operator Overloading  (a + b → a.__add__(b); __eq__, __lt__, __len__; the data model idea)
5. iterator-protocol — The Iterator Protocol (new depth)  (for calls iter() then next() until StopIteration; __iter__/__next__ in your own class)
6. dataclasses — Data Classes (new)  (@dataclass generates __init__/__repr__/__eq__; fields with defaults; frozen)
7. application-design — Designing a Larger Application  (separating logic and UI, a phone-book: classes for data, a class for the app, file storage)

## 11 Comprehensions & Recursion  (part-11)
1. list-comprehensions — List Comprehensions  ([expr for x in xs if cond] as a pipeline; equivalent loop; conditional expression inside)
2. more-comprehensions — Dict and Set Comprehensions  (and comprehensions over objects)
3. recursion — Recursion  (a function calling itself; base case; stack of frames grows to the base case then unwinds)
4. recursion-return-values — Recursion with Return Values  (factorial, fibonacci; values flowing back up the stack; the cost of naive fib)
5. binary-search — Binary Search  (halving the range; log2(n) steps vs linear search; recursive and iterative)
6. recursive-trees — Recursive Data: Trees  (binary tree nodes, recursive sum/height/traversal; sorted binary tree insert & find)
7. memoization — Memoization (new)  (cache results in a dict, functools.lru_cache, fib calls collapse from exponential to linear)

## 12 Functional Python  (part-12)
1. functions-as-values — Functions are Objects  (assign/pass functions; sort(key=...) on your own objects)
2. lambda — Lambda Expressions  (anonymous one-expression functions; key=lambda p: p.age)
3. closures — Closures (new)  (inner function remembers enclosing variables via cells; nonlocal; factory functions)
4. decorators — Decorators (new)  (@decorator ≡ f = decorator(f); wrapper functions; timing/logging examples; functools.wraps)
5. generators — Generators  (yield suspends the frame and resumes it on next(); state kept between calls; infinite generators)
6. generator-expressions — Lazy Pipelines  (generator expressions, memory: list vs generator, chaining lazily)
7. map-filter-reduce — map, filter and reduce  (iterators that process on demand; functools.reduce folding; comparison with comprehensions)
8. regular-expressions — Regular Expressions  (re.search/findall/fullmatch, character classes, quantifiers, groups; the pattern engine scanning text)

## 13 Modern Python Tooling  (new chapter — replaces pygame)
1. venv-and-pip — Virtual Environments and pip  (why isolate; python -m venv; site-packages and sys.path; pip install from PyPI; requirements files)
2. project-structure — Structuring a Project  (packages with __init__.py, absolute imports, src layout, pyproject.toml basics, python -m)
3. type-hints — Type Hints  (annotations are not enforced at runtime; mypy catches bugs before running; list[int], Optional, return types)
4. testing — Testing with pytest  (assert-based tests, test discovery, arrange-act-assert, testing edge cases, red → green)
5. code-quality — Linting, Formatting and Logging  (ruff/black, logging levels vs print, reading a stack trace in logs)
