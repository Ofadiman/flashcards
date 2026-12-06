import type { Topic } from "../schemas/topic.schema.ts";

const REACT_TOPIC = {
  slug: "react",
  title: "React",
  cards: [
    {
      question:
        "What is the `children` prop in React, and how do you type it in TypeScript with `ReactNode` versus `ReactElement`?",
      answer: `\`children\` is the prop a React component receives with whatever content you nest between
its opening and closing JSX tags, so a wrapper such as a card or a panel can render
content it does not need to know about. In TypeScript the broadest type is
\`React.ReactNode\`, which accepts anything JSX can render: JSX elements, strings,
numbers, booleans, \`null\`, \`undefined\`, and arrays of these. \`React.ReactElement\` is
narrower and accepts only JSX elements, so a plain string, a number, or \`null\` passed as
children is a type error. Neither type accepts a component itself, such as \`UserList\`
without angle brackets; they accept what rendering produces, not the function that
renders it. Use \`ReactNode\` for general wrappers, and use \`ReactElement\` only when the
component really needs an element, for example to clone it or read its props.`,
    },
    {
      question:
        "How can passing JSX through the `children` prop prevent unnecessary re-renders in React, without using `memo`?",
      answer: `When a wrapper component updates its own state, React re-renders the wrapper, but
children passed in as JSX were created by the parent, and the parent did not re-render,
so React receives the same element objects as before and skips re-rendering them. If the
wrapper rendered the expensive component directly in its own body, every state change in
the wrapper would create a new element and re-render it. Moving state down into a
wrapper and lifting the expensive content up as \`children\` therefore limits each update
to the part of the tree that owns the state, which is why the React docs suggest this
before reaching for \`memo\`.

~~~tsx
import { useState, type ReactNode } from "react";

function ScrollTracker({ children }: { children: ReactNode }) {
  const [scrollTop, setScrollTop] = useState(0);

  return (
    <div style={{ height: 300, overflow: "auto" }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
      <p>Scrolled: {scrollTop}px</p>
      {children}
    </div>
  );
}

function ExpensiveChart() {
  return <svg width={400} height={200} />;
}

export function Page() {
  return (
    <ScrollTracker>
      <ExpensiveChart />
    </ScrollTracker>
  );
}
~~~`,
    },
    {
      question:
        "What is the difference between a presentational component and a container component in React, and why would you split a component this way?",
      answer: `A presentational component controls how data appears, and a container component controls
what data appears. The presentational component receives everything through props,
including loading and error state, renders the markup, and reports user actions through
callback props such as \`onRefresh\` instead of handling them itself. The container loads
the data, for example with React Query's \`useQuery\`, which fetches it and caches it
under the query key. It selects what is needed, manages state, and passes the result
down; it renders no markup of its own, so it does not decide what the list or the empty
message looks like. Because the presentational component does not know where its data
comes from, it can show data from an API, from local state, or from test data without
any change, which makes it easy to reuse and to test with plain props. Each kind of
change touches one component: a new empty message goes in the presentational component,
a new endpoint goes in the container.

~~~jsx
import { useQuery } from "@tanstack/react-query";
import { getUsers } from "./api";

export function UserList({ users, isPending, isError, onRefresh }) {
  if (isPending) {
    return <p>Loading users...</p>;
  }

  if (isError) {
    return (
      <section>
        <p>Users are unavailable.</p>
        <button type="button" onClick={onRefresh}>
          Try again
        </button>
      </section>
    );
  }

  return (
    <section>
      <h2>Users</h2>
      {users.length === 0 ? (
        <p>No users.</p>
      ) : (
        <ul>
          {users.map((user) => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onRefresh}>
        Refresh
      </button>
    </section>
  );
}

export function UserListContainer() {
  const {
    data: users = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  return <UserList users={users} isPending={isPending} isError={isError} onRefresh={() => void refetch()} />;
}
~~~`,
    },
  ],
} as const satisfies Topic;

export default REACT_TOPIC;
