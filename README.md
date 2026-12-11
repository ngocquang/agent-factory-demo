# MyWorks

**MyWorks** (package `so-muc`) is a single-page todo list app that runs in the browser. Data is stored in `localStorage`, so no backend is needed. The interface is polished and animated: an ink stroke crosses out finished tasks, and confetti falls when every task in a list is done.

## Features

- Add and edit tasks, set a priority and a due date.
- Finished tasks sit in their own group, apart from the open tasks.
- Multiple lists of tasks.
- Reorder by drag and drop or with `Alt+↑` / `Alt+↓`.
- `Undo` after deleting a task.
- Search that ignores diacritics.
- Keyboard shortcuts: `N` add a task, `/` search, `?` help, `E` edit, `Space` complete, `P` change priority, `1`–`9` switch list, `Esc` close.
- Syncs across browser tabs without a reload.

See [docs/intents/todo-app.md](docs/intents/todo-app.md) for details.

## Tech stack

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [motion](https://motion.dev/) for animation
- [vitest](https://vitest.dev/) for tests
- [oxlint](https://oxc.rs/docs/guide/usage/linter) for linting

## Running

```sh
pnpm install   # install packages
pnpm dev       # start the dev server (or ./run-dev.sh)
pnpm build     # type-check and build for production
pnpm test      # run tests
pnpm lint      # run oxlint
```

## Documentation

- [docs/intents/todo-app.md](docs/intents/todo-app.md): the purpose and intended behavior of the app.
- [docs/GLOSSARY.md](docs/GLOSSARY.md): glossary of terms.
