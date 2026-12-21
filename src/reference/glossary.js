// Reference glossary. Add terms as lessons introduce them: { term, code?, text, lesson? }.
export const GLOSSARY = [
  { term: 'Source code', code: '.py', text: 'The text of a program, saved in a file whose name ends in .py.', lesson: 'source-to-output' },
  { term: 'Interpreter', code: 'python3', text: 'The program that reads Python source code and runs it. The standard interpreter, written in C, is CPython.', lesson: 'source-to-output' },
  { term: 'Token', text: 'One "word" of Python source: a name, a number, a string, an operator or a NEWLINE.', lesson: 'source-to-output' },
  { term: 'Abstract syntax tree', code: 'ast', text: 'A tree that captures the structure and meaning of the code, built by the parser from the tokens.', lesson: 'source-to-output' },
  { term: 'Bytecode', code: 'dis', text: 'A list of small instructions for the Python Virtual Machine, produced by the compiler.', lesson: 'source-to-output' },
  { term: '.pyc file', code: '__pycache__', text: 'Bytecode of an imported module, cached on disk so later runs can skip compiling it.', lesson: 'source-to-output' },
  { term: 'Python Virtual Machine', code: 'PVM', text: 'The loop inside CPython that executes bytecode one instruction at a time, using a value stack.', lesson: 'source-to-output' },
  { term: 'SyntaxError', text: 'Raised when the parser finds code that breaks Python’s grammar — before anything runs.', lesson: 'source-to-output' },
];
