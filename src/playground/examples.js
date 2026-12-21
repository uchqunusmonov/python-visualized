// Example programs for the playground's dropdown (one per chapter theme).
export const EXAMPLES = [
  {
    id: 'names',
    title: 'Variables & reassignment',
    code: `x = 10
y = x
x = x + 5
name = "Ada"
name = name + " Lovelace"
print(x, y, name)
`,
  },
  {
    id: 'branch',
    title: 'if / elif / else',
    code: `temperature = 23

if temperature > 30:
    advice = "stay inside"
elif temperature > 18:
    advice = "go for a walk"
else:
    advice = "bring a jacket"

print(advice)
`,
  },
  {
    id: 'while',
    title: 'while loop with an accumulator',
    code: `total = 0
n = 1
while n <= 5:
    total = total + n
    n = n + 1
print("sum 1..5 =", total)
`,
  },
  {
    id: 'slicing',
    title: 'String slicing',
    code: `word = "playground"
first = word[0]
last = word[-1]
middle = word[2:6]
backwards = word[::-1]
print(first, last, middle, backwards)
`,
  },
  {
    id: 'calls',
    title: 'Function calls & the call stack',
    code: `def square(n):
    result = n * n
    return result

def sum_of_squares(a, b):
    total = square(a) + square(b)
    return total

answer = sum_of_squares(3, 4)
print(answer)
`,
  },
  {
    id: 'recursion',
    title: 'Recursion: factorial',
    code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
`,
  },
  {
    id: 'aliasing',
    title: 'List aliasing (b = a)',
    code: `a = [1, 2, 3]
b = a          # no copy: two names, one list
b.append(4)
print(a)

c = a.copy()   # a real copy
c.append(5)
print(a, c)
`,
  },
  {
    id: 'counting',
    title: 'Counting with a dict',
    code: `text = "the cat and the hat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
`,
  },
  {
    id: 'input',
    title: 'Reading input()',
    code: `name = input("What is your name? ")
age = int(input("How old are you? "))
print("Hi", name + "!")
print("Next year you will be", age + 1)
`,
    stdin: 'Ada\n36',
  },
];

export const DEFAULT_CODE = EXAMPLES[0].code;
