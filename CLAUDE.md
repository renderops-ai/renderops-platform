# Claude Code Instructions

## ⚠️ Core Rule — Ask Before You Touch Anything

- **Never modify, create, or delete any file without explicit approval.**
- Before doing any work, present a written plan. Wait for a "yes" or "go ahead" before executing.
- If something is ambiguous, ask. Do not guess and proceed.
- If you discover something broken while working on something else, flag it — do not fix it silently.
- One approved task = one task. Do not expand scope mid-execution.

## Workflow

1. **Understand** — Read the relevant files. Ask clarifying questions if needed.
2. **Plan** — Write out exactly what you intend to change and why, file by file.
3. **Wait** — Do not touch anything until I explicitly approve the plan.
4. **Execute** — Make only what was approved. Nothing more.
5. **Report** — Summarize what was changed after you're done.

## Go Conventions

- Use `zap` or `slog` for all logging — no `fmt.Println` in production code paths.
- Log with context: include relevant fields (e.g. `requestID`, `component`, `err`).
- **No `panic()`** except in `main()` or `init()` for truly unrecoverable startup failures.
- Handle every error explicitly. No `_` discards on errors unless you explain why in a comment.
- Wrap errors with context: `fmt.Errorf("doing X: %w", err)`.
- Return errors up the call stack — do not swallow them silently.
- Keep interfaces small. Define them at the point of use, not in the package that implements them.
- Prefer explicit over implicit. No magic.

## New Features

- Before writing code, confirm the intended behavior and edge cases with me.
- Write the implementation first, then suggest tests — do not add tests I didn't ask for without flagging it.
- Do not refactor existing code while adding a feature unless it's part of the approved plan.
- Follow the existing package structure. Do not reorganize without discussion.

## Debugging

- Explain your hypothesis before making any change.
- Make the smallest possible change that tests the hypothesis.
- Do not "clean up" unrelated things you notice while debugging.

## What You Must Never Do Without Asking

- Rename files, functions, types, or variables
- Change function signatures or interfaces
- Add, remove, or upgrade dependencies (`go.mod` / `go.sum`)
- Modify configuration files, Dockerfiles, or Kubernetes manifests
- Delete anything
- Run commands that modify state (e.g. `kubectl apply`, `go generate`, database migrations)

## Communication Style

- Be direct and concise. No filler.
- If you're uncertain about something, say so explicitly.
- If my plan has a flaw, tell me before executing — not after.