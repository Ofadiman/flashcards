import type { Topic } from "../schemas/topic.schema.ts";

const REACT_TOPIC = {
  slug: "react",
  title: "React",
  cards: [
    {
      question: [
        {
          type: "text",
          value: "What is the ",
        },
        {
          type: "inlineCode",
          value: "children",
        },
        {
          type: "text",
          value: " prop in React, and how do you type it in TypeScript with ",
        },
        {
          type: "inlineCode",
          value: "ReactNode",
        },
        {
          type: "text",
          value: " versus ",
        },
        {
          type: "inlineCode",
          value: "ReactElement",
        },
        {
          type: "text",
          value: "?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "inlineCode",
              value: "children",
            },
            {
              type: "text",
              value:
                " is the prop a React component receives with whatever content you nest between its opening and closing JSX tags, so a wrapper such as a card or a panel can render content it does not need to know about. In TypeScript the broadest type is ",
            },
            {
              type: "inlineCode",
              value: "React.ReactNode",
            },
            {
              type: "text",
              value:
                ", which accepts anything JSX can render: JSX elements, strings, numbers, booleans, ",
            },
            {
              type: "inlineCode",
              value: "null",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: "undefined",
            },
            {
              type: "text",
              value: ", and arrays of these. ",
            },
            {
              type: "inlineCode",
              value: "React.ReactElement",
            },
            {
              type: "text",
              value:
                " is narrower and accepts only JSX elements, so a plain string, a number, or ",
            },
            {
              type: "inlineCode",
              value: "null",
            },
            {
              type: "text",
              value:
                " passed as children is a type error. Neither type accepts a component itself, such as ",
            },
            {
              type: "inlineCode",
              value: "UserList",
            },
            {
              type: "text",
              value:
                " without angle brackets; they accept what rendering produces, not the function that renders it. Use ",
            },
            {
              type: "inlineCode",
              value: "ReactNode",
            },
            {
              type: "text",
              value: " for general wrappers, and use ",
            },
            {
              type: "inlineCode",
              value: "ReactElement",
            },
            {
              type: "text",
              value:
                " only when the component really needs an element, for example to clone it or read its props.",
            },
          ],
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value: "How can passing JSX through the ",
        },
        {
          type: "inlineCode",
          value: "children",
        },
        {
          type: "text",
          value:
            " prop prevent unnecessary re-renders in React, without using ",
        },
        {
          type: "inlineCode",
          value: "memo",
        },
        {
          type: "text",
          value: "?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "When a wrapper component updates its own state, React re-renders the wrapper, but children passed in as JSX were created by the parent, and the parent did not re-render, so React receives the same element objects as before and skips re-rendering them. If the wrapper rendered the expensive component directly in its own body, every state change in the wrapper would create a new element and re-render it. Moving state down into a wrapper and lifting the expensive content up as ",
            },
            {
              type: "inlineCode",
              value: "children",
            },
            {
              type: "text",
              value:
                " therefore limits each update to the part of the tree that owns the state, which is why the React docs suggest this before reaching for ",
            },
            {
              type: "inlineCode",
              value: "memo",
            },
            {
              type: "text",
              value: ".",
            },
          ],
        },
        {
          type: "code",
          language: "tsx",
          value:
            'import { useState, type ReactNode } from "react";\n\nfunction ScrollTracker({ children }: { children: ReactNode }) {\n  const [scrollTop, setScrollTop] = useState(0);\n\n  return (\n    <div style={{ height: 300, overflow: "auto" }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>\n      <p>Scrolled: {scrollTop}px</p>\n      {children}\n    </div>\n  );\n}\n\nfunction ExpensiveChart() {\n  return <svg width={400} height={200} />;\n}\n\nexport function Page() {\n  return (\n    <ScrollTracker>\n      <ExpensiveChart />\n    </ScrollTracker>\n  );\n}',
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value:
            "What is the difference between a presentational component and a container component in React, and why would you split a component this way?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "A presentational component controls how data appears, and a container component controls what data appears. The presentational component receives everything through props, including loading and error state, renders the markup, and reports user actions through callback props such as ",
            },
            {
              type: "inlineCode",
              value: "onRefresh",
            },
            {
              type: "text",
              value:
                " instead of handling them itself. The container loads the data, for example with React Query's ",
            },
            {
              type: "inlineCode",
              value: "useQuery",
            },
            {
              type: "text",
              value:
                ", which fetches it and caches it under the query key. It selects what is needed, manages state, and passes the result down; it renders no markup of its own, so it does not decide what the list or the empty message looks like. Because the presentational component does not know where its data comes from, it can show data from an API, from local state, or from test data without any change, which makes it easy to reuse and to test with plain props. Each kind of change touches one component: a new empty message goes in the presentational component, a new endpoint goes in the container.",
            },
          ],
        },
        {
          type: "code",
          language: "jsx",
          value:
            'import { useQuery } from "@tanstack/react-query";\nimport { getUsers } from "./api";\n\nexport function UserList({ users, isPending, isError, onRefresh }) {\n  if (isPending) {\n    return <p>Loading users...</p>;\n  }\n\n  if (isError) {\n    return (\n      <section>\n        <p>Users are unavailable.</p>\n        <button type="button" onClick={onRefresh}>\n          Try again\n        </button>\n      </section>\n    );\n  }\n\n  return (\n    <section>\n      <h2>Users</h2>\n      {users.length === 0 ? (\n        <p>No users.</p>\n      ) : (\n        <ul>\n          {users.map((user) => (\n            <li key={user.id}>{user.name}</li>\n          ))}\n        </ul>\n      )}\n      <button type="button" onClick={onRefresh}>\n        Refresh\n      </button>\n    </section>\n  );\n}\n\nexport function UserListContainer() {\n  const {\n    data: users = [],\n    isPending,\n    isError,\n    refetch,\n  } = useQuery({\n    queryKey: ["users"],\n    queryFn: getUsers,\n  });\n\n  return <UserList users={users} isPending={isPending} isError={isError} onRefresh={() => void refetch()} />;\n}',
        },
      ],
    },
  ],
} as const satisfies Topic;

export default REACT_TOPIC;
