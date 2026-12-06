# Agent instructions

## Git workflow

- Work directly on `main` in the existing checkout.
- Commit or amend only when the user explicitly requests it. Push those commits directly to `origin/main`.
- Preserve unrelated user changes.

## Validation

- Use `mise.toml`, package scripts, and CI configuration as the source of truth for setup and validation commands.
- Run checks relevant to the changed files before committing and pushing.

## Constants

- Name fixed values in `CONSTANT_CASE`, including configuration values, labels, and paths resolved once at module load.
- Use `as const` on TypeScript constant initializers that are literals, including objects, arrays, and template literals.

## React component structure

Keep companion files next to the component and give them the same filename stem. `Component` stands for that stem in the patterns below. Create each file when its role applies.

- `Component.tsx` contains the exported component definition, including its rendering and interaction wiring.
- `Component.types.ts` contains declarations for props and other component-specific types.
- `Component.constants.ts` contains component-owned named constants by default, including those with a single caller, and uses `CONSTANT_CASE` for every exported variable name.
- `Component.utils.ts` contains every component-local pure data helper, including predicates and transformations.
- `Component.context.tsx` contains the context, provider, and consumer hook when descendants need to share state scoped to the component tree.
- `Component.hooks.ts` contains component-specific custom hooks, reducers, and state management logic extracted from the component.
- `Component.i18n.ts` contains exported definitions for every component-owned constant string displayed in the UI, along with component-specific translation keys and messages when the app's localization setup calls for them.
- `Component.schema.ts` contains runtime validation schemas for component inputs or form data, with TypeScript types inferred from those schemas when they describe the same shape.
- `Component.styles.ts` contains component styles when using CSS-in-JS.
- `Component.module.css` contains component styles when using CSS modules.
- `Component.stories.tsx` contains stories for the meaningful states and interactions of each visual component when Storybook is configured.
- `Component.fixtures.ts` contains stable sample data shared by two or more tests or stories.
- `Component.test-utils.tsx` contains render helpers or queries shared across tests in a component-test suite.
- `Component.test.tsx` contains unit tests for the component's user-visible behavior.
