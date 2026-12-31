# GATE C practice

A practice site for the Programming and Data Structures part of the GATE exam. It uses only C.

## Open it
1. Unzip the folder.
2. Open `site/index.html` in a browser. Nothing must be installed.

Answers and progress are saved only in the browser.

## What is inside
- 173 original questions: 87 MCQ, 24 MSQ and 62 NAT. They are GATE style, not official past papers.
- 10 syllabus parts: Programming in C, recursion, arrays, stacks, queues, linked lists, trees, binary search trees, binary heaps, graphs.
- 10 question models, each with a method.
- Key rules, a timed mock test with GATE marking, and progress.

## Files
- `src/q1.js`, `src/q2.js`, `src/q3.js`: the questions. Add new ones at the end of a topic, because saved progress uses their order.
- `tools/build.js`: checks the answers with gcc and writes `site/questions.js`. Run `node tools/build.js`. It needs Node.js and gcc.
- `tools/test.js`: the browser test. It needs Playwright.
- `site/`: the finished website. `meta.js` has the rules and the models.

## What was checked
- 151 answers were checked by running or compiling C code with gcc on Linux. The other 22 come from rules of C or textbook results. The site says which one it is for each question.
- The browser test ran in Chromium on Linux. It was not run on Windows or in other browsers.
