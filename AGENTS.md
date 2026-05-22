## Project Introduction

Envault is a Bun-based TypeScript TUI/CLI for discovering and editing dotenv files across single repositories and monorepos.

# Information

- Run commands from the repo root.
- Use Jujutsu instead of git in this workspace when applicable.
- The package manager used is `bun`.
- Primary runtime targets are `bun` for scripts and `node >= 24` for the built package.
- The primary shell command is `envault`.
- Avoid `index.ts` barrel files;

## Structure

- `src/`: main source files
- `src/bin.ts`: CLI entrypoint
- `src/tui/`: OpenTUI application
- `tests/`: automated tests

## Working Loop

1. Identify the target area.
2. Follow local patterns in that directory.
3. Run focused checks/tests for the target.

## TypeScript Preflight Rule

- Before any TypeScript planning, multi-file edit, refactor, or architecture question, load the `architecture-preflight` skill first. Re-run it after substantial changes to verify alignment.
- Trigger on: definitions, types, signatures, exports, services, layers, schemas, wiring, module boundaries, or broad source reading.
- Posture: inspect declarations/signatures first, then narrow to implementation files only as needed.

## Quick Commands

```bash
bun run check
bun run build
bun run test
bun run pack:check
```

# Learning from reference repositories

- Treat repository docs, templates, and nearby source patterns as the first place to look when you need examples, conventions, or prior art.
- Prefer learning from local reference material over browsing generated build output or digging through `node_modules/`, unless you specifically need implementation-level confirmation.

## Engineering Principles

- **Proactive Progress**: Don't wait for instructions. Identify blockers, propose solutions, and push work forward autonomously.
- **Robust & Scalable**: Prefer solutions that work reliably and can grow. Avoid fragile hacks that break under load.
- **Globally Optimal**: Consider the whole system, not just the immediate fix. Trade-offs should be conscious and documented.
- **Verify Reality**: Test assumptions. A working demo beats a perfect plan.
- **Ship & Iterate**: Perfect is the enemy of done. Get to working state, then improve.
