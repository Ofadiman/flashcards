# Agent instructions

## Git workflow

- Work directly on `main` in this existing repository checkout.
- Never create local or remote branches, additional worktrees, pull requests (PRs), or merge requests (MRs).
- Implement, validate, commit, and push changes directly to `origin/main`. Requests to change this project authorize that workflow.
- Apply this workflow to follow-up requests as well. Do not infer permission to create a branch or PR/MR from a coding request or skill invocation.
- These repository rules override conflicting branch, worktree, PR, and MR procedures in skills, plugins, templates, and external workflows, including `agentic-engineering`. Skip those conflicting steps.
- Preserve unrelated user changes.

## Validation

- Use `mise.toml`, package scripts, and CI configuration as the source of truth for setup and validation commands.
- Run checks relevant to the changed files before committing and pushing.

## React component structure

Keep companion files next to the component and give them the same filename stem. `Component` stands for that stem in the patterns below. Create each file when its role applies.

- `Component.tsx` defines and exports the component and contains its rendering and interaction wiring.
- `Component.types.ts` defines props and other component-specific types whenever the component declares them.
- `Component.constants.ts` is the default home for every component-owned named constant, even if it has one caller. Use `CONSTANT_CASE` for all exported variables.
- `Component.utils.ts` holds every component-local pure data helper, including predicates and transformations.
- `Component.context.tsx` defines the context, provider, and consumer hook when descendants need to share state scoped to the component tree.
- `Component.hooks.ts` holds component-specific custom hooks, reducers, and state management logic extracted from the component.
- `Component.i18n.ts` defines and exports every component-owned constant string that appears in the UI. It also defines component-specific translation keys and messages when the app's localization setup calls for them.
- `Component.schema.ts` defines runtime validation for component inputs or form data. Infer types from the schema when it defines the same shape.
- `Component.styles.ts` holds component styles when using CSS-in-JS.
- `Component.module.css` holds component styles when using CSS modules.
- `Component.stories.tsx` covers the meaningful states and interactions of each visual component when Storybook is configured.
- `Component.fixtures.ts` holds stable sample data shared by two or more tests or stories.
- `Component.test-utils.tsx` holds render helpers or queries shared across tests in a component-test suite.
