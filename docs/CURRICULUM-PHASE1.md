# Python Visualized — Phase 1 curriculum

Source material: /private/tmp/claude-501/s/869650564301/scratchpad/src/programming-26/data/part-N/*.md (MOOC.fi, CC BY-NC-SA).
Rewrite in our own words; never paste large chunks of the original text. Exercises in the source are NOT reproduced; at most mention a tiny example.

Every lesson: 4–8 steps, each step one idea, scene changes each step, a looping animation that SHOWS the idea
(not decoration). Last step usually kind "recap". Python version: 3.12+ (show 3.12 bytecode names, e.g. BINARY_OP).

## 00 How Python Runs Your Code  (new chapter — the course's differentiator)
1. from-source-to-output — From Source to Output  (built by the foundation agent; do not rewrite)
2. tokens — Tokens: How Python Reads Text  (characters → tokens: NAME, OP, NUMBER, STRING, NEWLINE, INDENT/DEDENT; comments dropped; SyntaxError/IndentationError born here)
3. parsing-ast — Parsing: From Tokens to a Tree  (grammar, AST of `total = 2 + 3 * 4`, precedence decides shape, ast.dump)
4. bytecode — Compiling to Bytecode  (AST → code object: co_code, co_consts, co_names; `dis`; __pycache__/*.pyc and when it is reused)
5. the-vm — The Virtual Machine Loop  (eval loop: fetch/decode/execute, instruction pointer, value stack: LOAD_CONST 2, LOAD_CONST 3 ... BINARY_OP, STORE_NAME; why Python is "interpreted" yet compiled)
6. names-and-objects — Names, Objects and Memory  (every value is an object with id/type/value; names are tags on objects; reassignment moves the tag; reference counts; garbage collection; small-int cache)
7. frames-call-stack — Frames and the Call Stack  (calling a function pushes a frame with its own locals and value stack; return pops it; recursion depth)
8. errors-at-each-stage — When Things Go Wrong  (syntax errors stop before running; runtime exceptions unwind frames; reading a traceback bottom-up)

## 01 Getting Started  (source part-1)
1. first-program — Your First Program  (print, strings, statements run top to bottom, comments)
2. arithmetic — Arithmetic  (+ - * / // % **, precedence, int vs float results)
3. input — Reading Input  (input() pauses the program, always returns str, store in a variable)
4. variables — Variables  (assignment right-to-left, reassignment, naming rules)
5. data-types — int, float and str  (type(), conversions int()/float()/str(), "5"+"5" vs 5+5, ValueError)
6. printing-values — Combining Values & f-strings  (+ with str, print with commas, f-strings)
7. floats — Floating Point Numbers  (binary fractions, 0.1+0.2, round)
8. if-statements — Conditional Statements  (comparison operators, bool, indentation = block)

## 02 Conditionals & Loops  (source part-2)
1. terminology — Programming Terminology  (statement, block, expression evaluated as a tree, function, type, syntax, debugging)
2. else-elif — else and elif  (one path taken; order of elif matters)
3. logical-operators — Logical Operators  (and/or/not truth tables, short-circuit, chained 1 < x < 5)
4. nested-conditionals — Nested Conditionals
5. while-loops — while Loops  (while True + break, loop with input until condition)
6. helper-variables — Helper Variables in Loops  (counter, sum, mean; trace table that fills row by row)
7. debug-prints — Debugging with print

## 03 Strings, Loops & Functions  (source part-3)
1. loop-conditions — Loops with Conditions  (initialise, condition, update; infinite loop)
2. building-strings — Building Strings  (concatenation in a loop creates new string objects)
3. string-indexing — Length and Indexing  (len, index 0..n-1, negative indices, IndexError)
4. slices-search — Slices and Searching  (s[a:b], s[a:b:step], in, find)
5. break-continue — break and continue
6. nested-loops — Nested Loops  (grid traced cell by cell)
7. defining-functions — Defining Functions  (def creates a function object bound to a name; call jumps in, parameters bound to arguments)
8. functions-and-globals — Functions and Global Variables  (local vs global namespace, why globals in functions are risky)

## 04 Lists & Iteration  (source part-4)
1. running-debugging — Running and Debugging Code  (script vs REPL, debugger: breakpoints, step over/into, variables pane)
2. return-values — Return Values  (return vs print, return ends the function, None)
3. nested-calls — Calls inside Calls  (evaluation order inside-out, call stack grows and shrinks)
4. lists — Lists  (indexing, append, insert, pop, remove; list = array of references with spare capacity)
5. list-tools — Sorting, min, max, sum  (sort() vs sorted(), methods vs functions)
6. for-loops — The for Loop  (iterating items, iterator moves a cursor)
7. range — The range Function  (start/stop/step, lazy, list(range(...)))
8. best-and-worst — Finding the Best Item  (running max pattern)
9. formatting — Formatting Output with f-strings  (width, precision, alignment)
10. immutability — Immutable Strings, Mutable Lists  (string methods return new strings; list passed to a function can be changed)
11. larger-programs — Building a Larger Program  (split into functions, pass data between them)
