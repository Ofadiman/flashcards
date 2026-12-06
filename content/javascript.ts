import type { Topic } from "../schemas/topic.schema.ts";

const JAVASCRIPT_TOPIC = {
  slug: "javascript",
  title: "JavaScript",
  cards: [
    {
      question:
        "What is a closure in JavaScript, and why does a `for` loop with `var` and `setTimeout` log the same number every time?",
      answer: `A closure is a function together with the variables of the scope it was created in: the
function keeps access to those variables even after the outer function has returned,
because it holds the variables themselves, not copies of their values. \`var\` is
function-scoped, so a \`for\` loop with \`var i\` has a single \`i\` shared by all iterations;
every callback passed to \`setTimeout\` closes over that same variable, and by the time
the callbacks run, the loop has finished and \`i\` is \`3\`, so the first loop below logs
\`3\` three times. \`let\` is block-scoped, and a \`for\` loop creates a new binding of a
\`let\` variable for each iteration, so each callback closes over its own binding and the
second loop logs \`0\`, \`1\`, and \`2\`. Closures are also how JavaScript keeps private state
without classes: \`createCounter\` returns functions that read and update \`count\`, and no
code outside them can reach that variable.

~~~js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j));
}

function createCounter() {
  let count = 0;

  return {
    increment: () => ++count,
    current: () => count,
  };
}
~~~`,
    },
    {
      question:
        "In what order does JavaScript run synchronous code, promise callbacks, and `setTimeout` callbacks, and why?",
      answer: `JavaScript runs on one thread, and the event loop decides what runs next. The current
script or task always runs to completion, so all synchronous code runs before any
callback. As soon as the call stack is empty, the event loop runs every job in the
microtask queue: \`then\`, \`catch\`, and \`finally\` callbacks, the rest of an \`async\`
function after an \`await\`, and \`queueMicrotask\` callbacks; microtasks queued while the
queue drains also run before it moves on. Only then does it take the next task from the
task queue, where \`setTimeout\` and \`setInterval\` callbacks and event handlers wait, and
after each task it drains the microtask queue again. A \`setTimeout\` with a delay of \`0\`
therefore runs after the promise callbacks queued by the same script, and a long chain
of microtasks delays timers and rendering, because the browser cannot render until the
microtask queue is empty. The example below logs its messages in the order of their
numbers; the second \`then\` runs after the code following \`await\` because it is queued
only when the first \`then\` finishes.

~~~js
console.log("1: script start");

setTimeout(() => console.log("7: setTimeout"), 0);

Promise.resolve()
  .then(() => console.log("4: first then"))
  .then(() => console.log("6: second then"));

async function run() {
  console.log("2: async function body");
  await null;
  console.log("5: after await");
}

run();

console.log("3: script end");
~~~`,
    },
    {
      question:
        "How does `this` get its value in a regular function compared with an arrow function in JavaScript?",
      answer: `In a regular function, \`this\` depends on how the function is called, not on where it is
defined. Called as a method, such as \`counter.increment()\`, \`this\` is the object before
the dot; called as a plain function, \`this\` is \`undefined\` in strict mode, which
includes modules and classes, and the global object otherwise; called with \`new\`, it is
the newly created object; and \`call\`, \`apply\`, and \`bind\` set it explicitly. An arrow
function has no \`this\` of its own: it uses the \`this\` of the scope it was defined in,
and \`call\`, \`apply\`, and \`bind\` cannot change it. In the module below,
\`counter.increment()\` returns \`1\`, and \`counter.incrementTwice()\` returns \`[2, 3]\`
because its arrow function uses the method's \`this\`. Calling the extracted \`increment()\`
throws a \`TypeError\`, because a plain call leaves \`this\` \`undefined\`, and so does
\`counter.reset()\`, because the arrow function took \`this\` from the top level of the
module, where it is also \`undefined\`. This is why a method passed as a callback loses
its object unless you bind it or wrap it in an arrow function, and why object methods
that use \`this\` should not be arrow functions.

~~~js
const counter = {
  count: 0,
  increment() {
    this.count += 1;
    return this.count;
  },
  incrementTwice() {
    return [1, 2].map(() => this.increment());
  },
  reset: () => {
    this.count = 0;
  },
};

counter.increment();
counter.incrementTwice();

const { increment } = counter;
increment();

counter.reset();
~~~`,
    },
  ],
} as const satisfies Topic;

export default JAVASCRIPT_TOPIC;
