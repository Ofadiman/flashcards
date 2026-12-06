import type { Topic } from "../schemas/topic.schema.ts";

const JAVASCRIPT_TOPIC = {
  slug: "javascript",
  title: "JavaScript",
  cards: [
    {
      question: [
        {
          type: "text",
          value: "What is a closure in JavaScript, and why does a ",
        },
        {
          type: "inlineCode",
          value: "for",
        },
        {
          type: "text",
          value: " loop with ",
        },
        {
          type: "inlineCode",
          value: "var",
        },
        {
          type: "text",
          value: " and ",
        },
        {
          type: "inlineCode",
          value: "setTimeout",
        },
        {
          type: "text",
          value: " log the same number every time?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "A closure is a function together with the variables of the scope it was created in: the function keeps access to those variables even after the outer function has returned, because it holds the variables themselves, not copies of their values. ",
            },
            {
              type: "inlineCode",
              value: "var",
            },
            {
              type: "text",
              value: " is function-scoped, so a ",
            },
            {
              type: "inlineCode",
              value: "for",
            },
            {
              type: "text",
              value: " loop with ",
            },
            {
              type: "inlineCode",
              value: "var i",
            },
            {
              type: "text",
              value: " has a single ",
            },
            {
              type: "inlineCode",
              value: "i",
            },
            {
              type: "text",
              value: " shared by all iterations; every callback passed to ",
            },
            {
              type: "inlineCode",
              value: "setTimeout",
            },
            {
              type: "text",
              value:
                " closes over that same variable, and by the time the callbacks run, the loop has finished and ",
            },
            {
              type: "inlineCode",
              value: "i",
            },
            {
              type: "text",
              value: " is ",
            },
            {
              type: "inlineCode",
              value: "3",
            },
            {
              type: "text",
              value: ", so the first loop below logs ",
            },
            {
              type: "inlineCode",
              value: "3",
            },
            {
              type: "text",
              value: " three times. ",
            },
            {
              type: "inlineCode",
              value: "let",
            },
            {
              type: "text",
              value: " is block-scoped, and a ",
            },
            {
              type: "inlineCode",
              value: "for",
            },
            {
              type: "text",
              value: " loop creates a new binding of a ",
            },
            {
              type: "inlineCode",
              value: "let",
            },
            {
              type: "text",
              value:
                " variable for each iteration, so each callback closes over its own binding and the second loop logs ",
            },
            {
              type: "inlineCode",
              value: "0",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "1",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "2",
            },
            {
              type: "text",
              value:
                ". Closures are also how JavaScript keeps private state without classes: ",
            },
            {
              type: "inlineCode",
              value: "createCounter",
            },
            {
              type: "text",
              value: " returns functions that read and update ",
            },
            {
              type: "inlineCode",
              value: "count",
            },
            {
              type: "text",
              value: ", and no code outside them can reach that variable.",
            },
          ],
        },
        {
          type: "code",
          language: "js",
          value:
            "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}\n\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log(j));\n}\n\nfunction createCounter() {\n  let count = 0;\n\n  return {\n    increment: () => ++count,\n    current: () => count,\n  };\n}",
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value:
            "In what order does JavaScript run synchronous code, promise callbacks, and ",
        },
        {
          type: "inlineCode",
          value: "setTimeout",
        },
        {
          type: "text",
          value: " callbacks, and why?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "JavaScript runs on one thread, and the event loop decides what runs next. The current script or task always runs to completion, so all synchronous code runs before any callback. As soon as the call stack is empty, the event loop runs every job in the microtask queue: ",
            },
            {
              type: "inlineCode",
              value: "then",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "catch",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "finally",
            },
            {
              type: "text",
              value: " callbacks, the rest of an ",
            },
            {
              type: "inlineCode",
              value: "async",
            },
            {
              type: "text",
              value: " function after an ",
            },
            {
              type: "inlineCode",
              value: "await",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "queueMicrotask",
            },
            {
              type: "text",
              value:
                " callbacks; microtasks queued while the queue drains also run before it moves on. Only then does it take the next task from the task queue, where ",
            },
            {
              type: "inlineCode",
              value: "setTimeout",
            },
            {
              type: "text",
              value: " and ",
            },
            {
              type: "inlineCode",
              value: "setInterval",
            },
            {
              type: "text",
              value:
                " callbacks and event handlers wait, and after each task it drains the microtask queue again. A ",
            },
            {
              type: "inlineCode",
              value: "setTimeout",
            },
            {
              type: "text",
              value: " with a delay of ",
            },
            {
              type: "inlineCode",
              value: "0",
            },
            {
              type: "text",
              value:
                " therefore runs after the promise callbacks queued by the same script, and a long chain of microtasks delays timers and rendering, because the browser cannot render until the microtask queue is empty. The example below logs its messages in the order of their numbers; the second ",
            },
            {
              type: "inlineCode",
              value: "then",
            },
            {
              type: "text",
              value: " runs after the code following ",
            },
            {
              type: "inlineCode",
              value: "await",
            },
            {
              type: "text",
              value: " because it is queued only when the first ",
            },
            {
              type: "inlineCode",
              value: "then",
            },
            {
              type: "text",
              value: " finishes.",
            },
          ],
        },
        {
          type: "code",
          language: "js",
          value:
            'console.log("1: script start");\n\nsetTimeout(() => console.log("7: setTimeout"), 0);\n\nPromise.resolve()\n  .then(() => console.log("4: first then"))\n  .then(() => console.log("6: second then"));\n\nasync function run() {\n  console.log("2: async function body");\n  await null;\n  console.log("5: after await");\n}\n\nrun();\n\nconsole.log("3: script end");',
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value: "How does ",
        },
        {
          type: "inlineCode",
          value: "this",
        },
        {
          type: "text",
          value:
            " get its value in a regular function compared with an arrow function in JavaScript?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value: "In a regular function, ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value:
                " depends on how the function is called, not on where it is defined. Called as a method, such as ",
            },
            {
              type: "inlineCode",
              value: "counter.increment()",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value:
                " is the object before the dot; called as a plain function, ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " is ",
            },
            {
              type: "inlineCode",
              value: "undefined",
            },
            {
              type: "text",
              value:
                " in strict mode, which includes modules and classes, and the global object otherwise; called with ",
            },
            {
              type: "inlineCode",
              value: "new",
            },
            {
              type: "text",
              value: ", it is the newly created object; and ",
            },
            {
              type: "inlineCode",
              value: "call",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "apply",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "bind",
            },
            {
              type: "text",
              value: " set it explicitly. An arrow function has no ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " of its own: it uses the ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " of the scope it was defined in, and ",
            },
            {
              type: "inlineCode",
              value: "call",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "apply",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "bind",
            },
            {
              type: "text",
              value: " cannot change it. In the module below, ",
            },
            {
              type: "inlineCode",
              value: "counter.increment()",
            },
            {
              type: "text",
              value: " returns ",
            },
            {
              type: "inlineCode",
              value: "1",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: "counter.incrementTwice()",
            },
            {
              type: "text",
              value: " returns ",
            },
            {
              type: "inlineCode",
              value: "[2, 3]",
            },
            {
              type: "text",
              value: " because its arrow function uses the method's ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: ". Calling the extracted ",
            },
            {
              type: "inlineCode",
              value: "increment()",
            },
            {
              type: "text",
              value: " throws a ",
            },
            {
              type: "inlineCode",
              value: "TypeError",
            },
            {
              type: "text",
              value: ", because a plain call leaves ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " ",
            },
            {
              type: "inlineCode",
              value: "undefined",
            },
            {
              type: "text",
              value: ", and so does ",
            },
            {
              type: "inlineCode",
              value: "counter.reset()",
            },
            {
              type: "text",
              value: ", because the arrow function took ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " from the top level of the module, where it is also ",
            },
            {
              type: "inlineCode",
              value: "undefined",
            },
            {
              type: "text",
              value:
                ". This is why a method passed as a callback loses its object unless you bind it or wrap it in an arrow function, and why object methods that use ",
            },
            {
              type: "inlineCode",
              value: "this",
            },
            {
              type: "text",
              value: " should not be arrow functions.",
            },
          ],
        },
        {
          type: "code",
          language: "js",
          value:
            "const counter = {\n  count: 0,\n  increment() {\n    this.count += 1;\n    return this.count;\n  },\n  incrementTwice() {\n    return [1, 2].map(() => this.increment());\n  },\n  reset: () => {\n    this.count = 0;\n  },\n};\n\ncounter.increment();\ncounter.incrementTwice();\n\nconst { increment } = counter;\nincrement();\n\ncounter.reset();",
        },
      ],
    },
  ],
} as const satisfies Topic;

export default JAVASCRIPT_TOPIC;
