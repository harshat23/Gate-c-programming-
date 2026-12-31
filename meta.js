// Sections follow the GATE syllabus line. Each topic has its key rules.
const SECTIONS = [
  ['Programming in C', ['types','ops','control','func','storage','ptr','str','struct','dma','bits']],
  ['Recursion', ['rec']], ['Arrays', ['arr']], ['Stacks', ['stack']], ['Queues', ['queue']],
  ['Linked lists', ['list']], ['Trees', ['tree']], ['Binary search trees', ['bst']],
  ['Binary heaps', ['heap']], ['Graphs', ['graph']]
];
const TOPICS = {
  types: ['Data types', [
    'If an int and an unsigned int meet in one expression, the int becomes unsigned. So -1 < 1u is false.',
    'An unsigned type with n bits works modulo 2^n. Signed overflow is undefined behaviour.',
    'char and short become int before any calculation.',
    'int / int cuts off the fraction. A cast after the division is too late.',
    '012 is octal, 0x12 is hexadecimal, and \'a\' has type int in C.',
    'sizeof does not run its operand.']],
  ops: ['Operators', [
    'Order to remember: postfix, unary, * / %, + -, shifts, < >, == !=, &, ^, |, &&, ||, ?:, =, comma.',
    '&& and || work from left to right and stop when the result is known.',
    'Unary operators, ?: and = group from right to left.',
    '-7 / 3 is -2 and -7 % 3 is -1. The remainder has the sign of the left operand.',
    'Changing a variable two times without a sequence point is undefined, for example i = i++ + 1.']],
  control: ['Loops and switch', [
    'A case without break falls into the next case. default can be anywhere.',
    'break leaves the nearest loop or switch. continue goes to the next round of the nearest loop.',
    'An else belongs to the nearest if that has no else.',
    'A semicolon directly after for (...) or while (...) is an empty body.',
    'A loop with i *= 2 runs about log2(n) times. If the inner loop runs i times, the total is about 2n.']],
  func: ['Functions', [
    'C passes every argument by value. To change a variable of the caller, pass its address.',
    'Changing the pointer parameter itself does not change the pointer of the caller.',
    'An array parameter is a pointer, so sizeof gives the pointer size.',
    'printf returns the number of printed characters.',
    'int (*f)(int) is a pointer to a function. int *f(int) is a function that returns a pointer.']],
  storage: ['Storage classes and scope', [
    'auto: lives in its block, on the stack, unknown first value.',
    'static local: lives until the program ends, starts at 0 or at a constant value, is initialised one time.',
    'All recursive calls share the same static variable.',
    'An inner variable hides an outer variable with the same name.',
    'C uses static scope: a name is linked to the place where the function is written.']],
  ptr: ['Pointers', [
    'p + i moves by i elements, which is i * sizeof(*p) bytes. q - p counts elements.',
    'a[i] is *(a + i). It is also i[a].',
    '*p++ reads and then moves the pointer. (*p)++ changes the value. *++p moves first.',
    'Read a declaration from the name: go right first, then left.',
    'const int *p protects the value. int *const p protects the pointer.']],
  str: ['Strings', [
    'A string ends with \'\\0\'. strlen does not count it, but sizeof of the array does.',
    'char a[] = "x" is a copy that can change. char *p = "x" points to a literal that must not change.',
    'strcmp returns 0 for equal strings. == compares only addresses.',
    'printf("%s", p + k) starts to print at index k.',
    'while (*d++ = *s++); copies a string with its \'\\0\'.']],
  struct: ['Structures and unions', [
    'Each member starts at a multiple of its alignment. The total is a multiple of the largest alignment.',
    'A union has the size of its largest member, plus padding if the alignment needs it.',
    'Structs can be copied with =, but not compared with ==.',
    '-> and . come before * and ++. So ++p->x is ++(p->x).',
    'On a little-endian machine, the lowest byte is stored first.']],
  dma: ['Dynamic memory', [
    'malloc does not set values. calloc sets them to 0. realloc keeps the old content.',
    'Losing the last pointer to a block is a memory leak.',
    'Using a block after free, or freeing it twice, is undefined behaviour.',
    'Never return the address of a local auto variable.',
    'To allocate inside a function, return the pointer or pass an int **.']],
  bits: ['Bits and macros', [
    'n & (n - 1) removes the lowest 1 bit. n & -n keeps only the lowest 1 bit.',
    'a ^ a is 0 and a ^ 0 is a.',
    'x << k multiplies by 2^k and x >> k divides by 2^k for unsigned values without overflow.',
    'A macro is text replacement. Put brackets around each parameter and around the full text.',
    '# makes a string. ## joins two tokens. Text inside quotes is not replaced.']],
  rec: ['Recursion', [
    'Work before the call happens on the way down. Work after the call happens on the way back, in reverse order.',
    'To count calls, write C(n) = 1 + the counts of the inner calls.',
    'fib(n) makes 2 x F(n+1) - 1 calls. Hanoi needs 2^n - 1 moves.',
    'Check that every input reaches a base case.',
    'The stack space depends on the depth, not on the number of calls.']],
  arr: ['Arrays', [
    'Row-major: address of a[i][j] = base + (i x columns + j) x size.',
    'Column-major: address = base + (j x rows + i) x size.',
    'For a[2][3], a + 1 moves by one row and &a + 1 moves by the full array.',
    'Elements without an initial value are 0 if at least one value is given.',
    'If the index starts at L, use (i - L) in place of i.']],
  stack: ['Stacks', [
    'Last in, first out. Push and pop need O(1).',
    'Postfix: push numbers. For an operator, the first pop is the right operand.',
    'Infix to postfix: pop operators with higher or equal precedence. For a right associative operator, pop only higher.',
    'n numbers in fixed push order give Catalan(n) = (2n)! / ((n+1)! n!) possible outputs.',
    'Uses: function calls, brackets, expressions, DFS, next larger element.']],
  queue: ['Queues', [
    'First in, first out.',
    'Circular queue, rear is the last element: count = (rear - front + n) mod n + 1.',
    'One place empty: full is (rear + 1) % n == front, and empty is front == rear.',
    'A queue from two stacks needs at most 4 stack operations for each element.',
    'A linked queue inserts at the tail and deletes at the head.']],
  list: ['Linked lists', [
    'To insert q after p: first q->next = p->next, then p->next = q.',
    'To reverse a list, use three pointers: previous, current and next.',
    'A slow and a fast pointer find the middle and find a loop.',
    'Deleting the last node of a singly linked list needs O(n), also with a tail pointer.',
    'Always test the empty list and the list with one node.']],
  tree: ['Trees', [
    'Leaves = nodes with two children + 1.',
    'A binary tree of height h (in edges) has at most 2^(h+1) - 1 nodes.',
    'Inorder with preorder, postorder or level order gives one unique tree.',
    'There are Catalan(n) shapes with n nodes.',
    'In a full m-ary tree with I internal nodes, there are (m - 1) x I + 1 leaves.']],
  bst: ['Binary search trees', [
    'All keys on the left are smaller, and all keys on the right are larger. This is true for full subtrees, not only for children.',
    'The inorder is sorted. So a preorder or a postorder alone gives the tree.',
    'Search, insert and delete need O(h). h is between log2(n) and n - 1.',
    'To delete a node with two children, replace it by its inorder successor or predecessor.',
    'n different keys give Catalan(n) different trees.']],
  heap: ['Binary heaps', [
    'With index 0 as the root: children 2i + 1 and 2i + 2, parent (i - 1) / 2.',
    'Insert: add at the end and move up. Delete the root: move the last element to the root and move it down.',
    'Insert and delete need O(log n). Reading the root needs O(1). Building the heap needs O(n).',
    'The last parent is at index n/2 - 1. The other half are leaves.',
    'The k-th largest element is at level k - 1 or nearer to the root.']],
  graph: ['Graphs', [
    'The sum of all degrees is 2E.',
    'BFS uses a queue and finds shortest paths when all edges are equal. DFS uses a stack or recursion.',
    'With adjacency lists, BFS and DFS need O(V + E). With a matrix they need O(V^2).',
    'A forest with V vertices and C components has V - C edges.',
    'A directed graph has a topological order exactly when it has no cycle.']]
};
// The question models: what the question looks like, how to solve it, what goes wrong.
const MODELS = {
  out: ['Trace the output', 'A short program is given. You find what it prints.',
    ['Write one column for each variable.', 'Change one value at a time, in the order of the program.', 'Check types, brackets and semicolons before you start.', 'Write the output as it is printed, with spaces.'],
    'Doing two steps in your head at once.'],
  count: ['Count calls, loops or shapes', 'You find how many times something happens, or how many different results exist.',
    ['Solve very small cases first: n = 0, 1, 2, 3.', 'Write a recurrence, such as C(n) = 1 + C(n-1) + C(n-2).', 'Look for a known series: 2^n - 1, Fibonacci or Catalan.', 'Check if the first call is counted too.'],
    'Giving the value of the function and not the number of calls.'],
  func: ['Say what a function computes', 'A function without a helpful name is given. You describe its result.',
    ['Choose a small input where the options give different results.', 'Run the function by hand on this input.', 'Remove the options that do not fit.', 'Test one special case, such as 0, 1 or an even length.'],
    'Choosing an input where two options give the same result.'],
  blank: ['Fill in the missing code', 'One expression or one line is missing in a correct program.',
    ['Say in words what must be true before and after the blank.', 'Put each option into the code.', 'Test the smallest case: an empty list, one element, or a full queue.'],
    'Choosing code that works in the middle but fails at the first or last element.'],
  err: ['Find the error', 'A program has a compile error, a crash, a memory leak or undefined behaviour.',
    ['Check the lifetime of each object: stack, static or heap.', 'Check that each pointer has a valid address before it is used.', 'Check const, register and string literals.', 'Decide if it is a compile error or a runtime problem.'],
    'Thinking that a program is correct because it can print the right value.'],
  ptr: ['Pointer and address arithmetic', 'You calculate an address, or read a value through one or more pointers.',
    ['Write the type of each expression.', 'The type gives the step size in bytes.', 'Change *(*(a + i) + j) into a[i][j].', 'Draw one box for each variable and one arrow for each pointer.'],
    'Adding bytes when the pointer moves by elements.'],
  mem: ['Memory size and layout', 'You find the size of a type, a block or a data structure, or the place where it is stored.',
    ['Write down the given sizes. Do not assume others.', 'Put each member at a multiple of its alignment.', 'Round the total up to the largest alignment.', 'Ask if the name is an array or a pointer.'],
    'Forgetting the padding at the end of a struct.'],
  decl: ['Read a declaration', 'You explain a declaration with *, [] and ().',
    ['Start at the name.', 'Go right for [] or ().', 'Then go left for *.', 'Leave the inner brackets and repeat.'],
    'Reading from left to right.'],
  trace: ['Trace a data structure', 'You run operations on a stack, queue, list, tree, heap or graph and give the final state.',
    ['Draw the structure after each operation.', 'Check the rule of the structure after each step.', 'For traversals, work on one subtree at a time.', 'Check at the end that no element is missing.'],
    'Using the rules of a similar structure, such as BST rules in a heap.'],
  stmt: ['Judge the statements', 'Several statements are given. More than one can be true.',
    ['Decide on each statement alone.', 'For "always", look for one counterexample.', 'Pay attention to the words worst case, average and at most.', 'In an MSQ there are no marks for a part of the answer.'],
    'Stopping after you find the first true statement.']
};
// Step by step memory pictures for the first screen. line = index of the line that has just run.
const TRACES = [
 { name: 'Pointers', code: ['int a = 5, b = 7;','int *p = &a, *q = &b;','int **r = &p;','**r = 9;','*r = q;','**r = **r + a;'],
   steps: [
    [0,'Two int variables are created.',[['main',[['a','5',1],['b','7',1]]]]],
    [1,'p holds the address of a. q holds the address of b.',[['main',[['a','5'],['b','7'],['p','→ a',1],['q','→ b',1]]]]],
    [2,'r holds the address of the pointer p.',[['main',[['a','5'],['b','7'],['p','→ a'],['q','→ b'],['r','→ p',1]]]]],
    [3,'Follow two arrows from r: first p, then a. So a changes.',[['main',[['a','9',1],['b','7'],['p','→ a'],['q','→ b'],['r','→ p']]]]],
    [4,'Follow one arrow from r: the pointer p changes. a stays 9.',[['main',[['a','9'],['b','7'],['p','→ b',1],['q','→ b'],['r','→ p']]]]],
    [5,'**r is now b. So b = 7 + 9.',[['main',[['a','9'],['b','16',1],['p','→ b'],['q','→ b'],['r','→ p']]]]] ] },
 { name: 'Recursion', code: ['int f(int n) {','    if (n == 0) return 1;','    int r = f(n - 1);','    return r * n;','}','/* main calls f(3) */'],
   steps: [
    [2,'f(3) starts and must wait for f(2).',[['f(3)',[['n','3',1],['r','?']]]]],
    [2,'f(2) gets its own n and r. It waits for f(1).',[['f(2)',[['n','2',1],['r','?']]],['f(3)',[['n','3'],['r','?']]]]],
    [2,'f(1) waits for f(0). The stack grows with each call.',[['f(1)',[['n','1',1],['r','?']]],['f(2)',[['n','2'],['r','?']]],['f(3)',[['n','3'],['r','?']]]]],
    [1,'f(0) is the base case and returns 1. Its frame is removed.',[['f(1)',[['n','1'],['r','1',1]]],['f(2)',[['n','2'],['r','?']]],['f(3)',[['n','3'],['r','?']]]]],
    [3,'f(1) returns 1 * 1 = 1.',[['f(2)',[['n','2'],['r','1',1]]],['f(3)',[['n','3'],['r','?']]]]],
    [3,'f(2) returns 1 * 2 = 2.',[['f(3)',[['n','3'],['r','2',1]]]]],
    [3,'f(3) returns 2 * 3 = 6. The function computes n!.',[['main',[['result','6',1]]]]] ] },
 { name: 'Linked list', code: ['struct node *p = NULL, *q;','while (h) {','    q = h->next;','    h->next = p;','    p = h;','    h = q;','}'],
   steps: [
    [0,'The list is 1, 2, 3. h points to the first node.',[['pointers',[['h','→ 1'],['p','NULL',1]]],['nodes',[['1','→ 2'],['2','→ 3'],['3','NULL']]]]],
    [3,'Round 1: q keeps the rest. Node 1 now points to p, which is NULL.',[['pointers',[['h','→ 1'],['p','NULL'],['q','→ 2',1]]],['nodes',[['1','NULL',1],['2','→ 3'],['3','NULL']]]]],
    [5,'p and h move one step.',[['pointers',[['h','→ 2',1],['p','→ 1',1],['q','→ 2']]],['nodes',[['1','NULL'],['2','→ 3'],['3','NULL']]]]],
    [3,'Round 2: node 2 turns around and points to node 1.',[['pointers',[['h','→ 2'],['p','→ 1'],['q','→ 3',1]]],['nodes',[['1','NULL'],['2','→ 1',1],['3','NULL']]]]],
    [5,'p and h move again.',[['pointers',[['h','→ 3',1],['p','→ 2',1],['q','→ 3']]],['nodes',[['1','NULL'],['2','→ 1'],['3','NULL']]]]],
    [3,'Round 3: node 3 points to node 2.',[['pointers',[['h','→ 3'],['p','→ 2'],['q','NULL',1]]],['nodes',[['1','NULL'],['2','→ 1'],['3','→ 2',1]]]]],
    [5,'h is NULL, so the loop ends. p is the first node of the reversed list: 3, 2, 1.',[['pointers',[['h','NULL',1],['p','→ 3',1],['q','NULL']]],['nodes',[['1','NULL'],['2','→ 1'],['3','→ 2']]]]] ] }
];
