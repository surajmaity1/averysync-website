# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

AGENTS.md (imported above) is binding: strict TDD (failing test in `tests/` first, then minimal code in `src/`), React purity/minimal-state rules, and RTL role-based queries.

## Commands

```bash
pnpm install
pnpm dev                                   # Vite dev server on :3000
pnpm test                                  # vitest run (jsdom)
pnpm test tests/unit/follow.api.test.ts    # single file
pnpm test -t "followRequestAction"         # tests matching a name
pnpm test:watch
pnpm build                                 # vite build && tsc (tsc is the typecheck; noEmit)
pnpm check                                 # prettier --check (CI fails on this)
pnpm format                                # prettier --write
pnpm routes:generate                       # regenerate src/routeTree.gen.ts
pnpm deploy                                # build + wrangler deploy (Cloudflare)
```

CI (`.github/workflows/test.yml`) runs `pnpm check`, `pnpm test`, `pnpm test:coverage` on Node 24. It does not run `pnpm build`, so run it locally for type errors. `tsconfig.json` only includes `src/`, so test files are not typechecked by `tsc`. There is no working lint script (`.eslintrc.json` is a leftover Next.js config).

Prettier style: no semicolons, single quotes, trailing commas, Tailwind class sorting plugin.

## Architecture

Client-side SPA: React 19 + Vite + TanStack Router (file-based) + TanStack Query + axios. Styling is Tailwind v4 with shadcn-style primitives in `src/components/ui/` (Radix + CVA); MUI is also a dependency. Deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, SPA fallback); `vercel.json` has an equivalent rewrite.

### Routing

- Routes live in `src/routes/`, using TanStack flat-file naming: `_internal.tsx` is a pathless layout for authenticated pages, `_internal.feed.$postId.tsx` → `/feed/:postId`, etc.
- The Vite config has **no TanStack router plugin**, so `src/routeTree.gen.ts` is not regenerated automatically. After adding or renaming a route file, run `pnpm routes:generate`.
- Route files stay thin. They lazy-import a page from `src/modules/<feature>` and handle search params via `validateSearch`.
- `_internal.tsx` gates its children on `useAuth()` (shimmer while loading, `ErrorPage` on error) and mounts the app-wide `Toaster`, `BottomNavbar`, and `FloatingChat`.
- `__root.tsx` mounts `SpaceSessionRoot` inside the router context on purpose, because it needs `useNavigate` and must never unmount.

### Data layer

- `src/api/<domain>/<domain>.api.ts` exports an object of endpoints, each shaped `{ key, fn }`. `key` is the TanStack Query key: either an array, or a function of params for parameterized queries, e.g. `FollowApi.listFollowers.key({ userId })`. `fn` calls `axiosAPIClient`. Types live alongside in `*.types.ts`; envelope responses use `TApiResponse<T>` (`{ data, message }`).
- `src/libs/axios-api-client.ts` sends cookie-based auth (`withCredentials`) to `VITE_BACKEND_API_URL`, and redirects to `/` on any 401 (except when already on `/`).
- Mutation hooks live in each module (`use-*-actions.ts`). The convention is to invalidate every related query key on success so the backend stays the single source of truth, and to show `toast.error(messageOf(error))` (from `src/libs/api-error.ts`) on failure.
- The current user comes from `useAuth()` (`src/hooks/useAuth.ts`), backed by the `UsersAPI.getUserInfo` query.

### Feature modules

`src/modules/<feature>/` (feed, chat, ai-chat, profile, notifications, home, legal) each hold an `index.tsx` page, `components/`, hooks, and pure `*.utils.ts` / `*.constants.ts` / `*.types.ts` files. Put testable logic in the pure utils files; unit tests target those and the API objects.

### Live audio "Spaces" (WebRTC)

- `src/utils/stream.ts`: `SpaceStreamManager` speaks to a Go SFU over WebSocket (`VITE_STREAM_URL` + `/ws`, JWT passed as a subprotocol). Its `MsgType` union must match the Go server's `domain/models.go`.
- `src/utils/space-session-store.ts` is an app-level singleton that owns the session. Components subscribe via `useSyncExternalStore`, so unmounting a view never tears down a live space; only explicit leave/end or a server signal does. The manager is injected through `ManagerFactory` / `ISpaceManager` so tests can use a fake.
- Roles are `host | cohost | listener`. Moderation rights are a role check (`roleCanModerate`), deliberately separate from the ability to speak.
- Other pure helpers in `src/utils/space-*.ts` (auto-join, manual-join, roster) have unit tests in `tests/unit/`.

### Tests

Tests use Vitest + jsdom + React Testing Library. They live in `tests/unit/` with shared mock data in `tests/fixtures/`, and the `@/` alias resolves to `src/`. API tests stub the transport with `vi.spyOn(axiosAPIClient, 'get' | 'post' | 'patch' | ...)`.

## Environment

`.env` needs `VITE_BACKEND_API_URL` and `VITE_STREAM_URL`, which are read in `src/config/app-config.ts`.
