# Flash Cards

An application for storing and displaying flash cards. Each flash card is a question/answer pair and belongs to a topic, such as React.

## Use cases

### Learning mode

The user picks a topic and reads every question/answer pair for that topic in a single document.

- The application shows all flash cards of the topic on one page.
- Each flash card shows its question together with its answer.

### Quiz mode

The user picks a topic and goes through its flash cards one by one, in random order.

- The application puts all flash cards of the topic into a queue in random order.
- The application shows the question of the first flash card in the queue.
- When the user clicks the flash card, the application shows its answer.
- When the user swipes the flash card left, the application moves it to the end of the queue, so it comes back later.
- When the user swipes the flash card right, the application removes it from the queue.

## Development

This is a React application built with Vite and TanStack Router. Install the tool versions in `mise.toml`, then run:

```sh
mise install
pnpm install --frozen-lockfile
pnpm start:dev
```

Open the URL printed by Portless with `/flashcards/` appended. Vite serves the app under `/flashcards/` in development and production. Routes use hash history, for example `/flashcards/#/react/learn`, so shared links and refreshes work on GitHub Pages without server rewrites.

## Routing

Routes use TanStack Router's file-based routing in `src/routes/`. `__root.tsx` provides the application root and not-found view, `index.tsx` is the home page, and `$topic/route.tsx` provides the topic layout and validation. `$topic/learn.tsx` and `$topic/quiz.tsx` provide the topic pages. `$topic/index.tsx` keeps bare topic URLs on the not-found page.

The TanStack Vite plugin generates `src/routeTree.gen.ts` during development and builds, and automatically splits route components into separate chunks. Generated router files are ignored by Git, ESLint, and Prettier. Do not edit them by hand. `tsr.config.json` shares the route directory and output path between the Vite plugin and CLI. Run `pnpm routes:generate` to regenerate routes explicitly; `pnpm typescript:check` does this before checking types, including on a clean checkout. Hash history and the GitHub Pages base path are configured in `src/router.tsx` and `vite.config.ts`.

## Content

Each topic is a JSON file in `content/`. Its filename must match its `slug`. The editor reads `schemas/topic.schema.json` through the file's `$schema` property. The schema defines the content structure and generates the application's TypeScript types in `src/generated/topic.d.ts`.

A minimal topic looks like this:

```json
{
  "$schema": "../schemas/topic.schema.json",
  "slug": "example",
  "title": "Example",
  "cards": [
    {
      "question": [{ "type": "text", "value": "What does this example show?" }],
      "answer": [
        {
          "type": "paragraph",
          "children": [
            { "type": "text", "value": "Use " },
            { "type": "inlineCode", "value": "text" },
            { "type": "text", "value": " and inlineCode fragments in paragraphs." }
          ]
        },
        { "type": "code", "language": "js", "value": "console.log('hello');" }
      ]
    }
  ]
}
```

Questions contain text and inline-code fragments. Answers contain paragraph and code blocks. Supported code languages are `html`, `css`, `js`, `jsx`, `tsx`, and `text`. Content has no Markdown or raw HTML format. Shiki highlights code during the build for both light and dark themes; its highlighter and grammars stay out of the browser bundle.

Vite validates all topics when starting, building, or reloading changed content. Adding or removing a topic updates the catalog automatically. Invalid content stops the build or displays the development error overlay. After editing the schema, run `pnpm content:generate` and commit the regenerated types. `pnpm content:check` rejects invalid content and stale types; CI runs it as part of the TypeScript check. Vite also regenerates types during development and builds.

## Checks

```sh
pnpm content:check
pnpm typescript:check
pnpm eslint:check
pnpm prettier:check
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Browser tests build the production app and test it under `/flashcards/`, including direct links, refreshes, history, learning content, syntax highlighting, quiz controls, and unknown routes. They also verify development reloads when topic files are added, corrected, or removed. `pnpm start:prod` previews the `dist/` build locally; it is a preview server, not a production hosting service.

## Deployment

GitHub Actions runs formatting, lint, type, content, browser, and build checks on pushes and pull requests. After all checks pass on a push to `main`, it deploys `dist/` to GitHub Pages using the workflow's `GITHUB_TOKEN` and OpenID Connect. Feature branches and pull requests do not deploy.

In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source. The default site address is <https://ofadiman.github.io/flashcards/>. The `/flashcards/` base is configured in `vite.config.ts`; change it if the repository name or hosting path changes. Hash routes remain relative to that document, so the router does not need a separate Pages base path.

The repository no longer uses Vercel. Once the GitHub Pages site is live, remove the old Vercel project or disable its deployment integration and remove the unused `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository settings.
