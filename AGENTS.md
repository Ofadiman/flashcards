# Agent instructions

## Git workflow

- Work directly on `main` in this existing repository checkout.
- Never create local or remote branches, additional worktrees, pull requests (PRs), or merge requests (MRs).
- Implement, validate, commit, and push changes directly to `origin/main`. Requests to change this project authorize that workflow.
- Apply this workflow to follow-up requests as well. Do not infer permission to create a branch or PR/MR from a coding request or skill invocation.
- These repository rules override conflicting branch, worktree, PR, and MR procedures in skills, plugins, templates, and external workflows, including `agentic-engineering`. Skip those conflicting steps.
- Preserve unrelated user changes.

## Validation

- Use [README.md](README.md) for setup and validation guidance; use the package scripts and CI configuration as the source of truth for check commands.
- Run checks relevant to the changed files before committing and pushing.
