# Agent Guidelines

This repository uses **npm workspaces** to manage multiple packages.  
When running npm commands against a specific package, **do not** `cd` into that package's directory.  
Instead, run npm from the repository root using the `-w` (workspace) flag.

## Why

- `cd web && npm install` changes the working directory for the rest of the session, which breaks relative paths and makes subsequent commands run from the wrong location.
- `npm <cmd> -w <workspace>` keeps the working directory at the repo root and targets only the specified workspace.
- Workspaces share a single `node_modules` at the root, so installing from one directory keeps the dependency tree consistent.

## Correct usage

Run all commands from the repository root:

```bash
# Install dependencies for the "web" workspace only
npm install -w web

# Run a script in the "web" workspace
npm run dev -w web

# Run a script in every workspace
npm run build

# Add a dependency to a specific workspace
npm install some-package -w web

# Execute an arbitrary command in a workspace
npm exec -- -w web some-command
```

## Incorrect usage (avoid)

```bash
cd web && npm install
cd web && npm run dev
```

## Workspaces

Defined in the root `package.json` under `workspaces`. Typical members include:

- `web`
- (add others as they are added)

## When `cd` is acceptable

Only for file inspection, editing, or git operations that are inherently directory-bound (e.g., `git log -- path/to/package`). Never for npm, yarn, pnpm, or other package-manager commands.

Powershell doesnt use `&&`.

## Verification

Before committing, confirm you ran package-manager commands from the repo root:

```bash
# Should print the repository root, not a subdirectory
pwd
```

## Enforcement

### Root package.json scripts

The root `package.json` provides copy-pasteable scripts so `-w` is the path of least resistance:

```bash
npm run dev:web       # instead of: cd web && npm run dev
npm run build:web     # instead of: cd web && npm run build
npm run install:web   # instead of: cd web && npm install
npm run lint:web      # instead of: cd web && npm run lint
npm run add:web       # instead of: cd web && npm install <pkg>
```

### Pre-commit hook

A pre-commit hook blocks the `cd ... && npm` anti-pattern in staged scripts.  
Install it (requires [husky](https://typicode.github.io/husky/)):

```bash
npx husky add .husky/pre-commit "sh .husky/pre-commit"
```

The hook script (`.husky/pre-commit`):

```bash
#!/bin/sh
# Block "cd <dir> && npm ..." patterns in staged scripts
if git diff --cached --name-only --diff-filter=ACM | grep -E '\.(sh|bash|js|ts|json|md)$' | while read -r file; do
  if [ -f "$file" ] && grep -qE 'cd\s+\S+\s*&&\s*npx?\s' "$file"; then
    echo "❌ Found 'cd ... && npm' anti-pattern in $file"
    echo "   Use 'npm <cmd> -w <workspace>' from the repo root instead."
    exit 1
  fi
done; then
  exit 1
fi
```

### CI check

A GitHub Actions workflow catches the anti-pattern even if the pre-commit hook is bypassed:

```yaml
# .github/workflows/check-npm-workspaces.yml
name: Check npm workspace usage

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Fail on cd && npm anti-pattern
        run: |
          if grep -rE 'cd\s+\S+\s*&&\s*npx?\s' --include='*.sh' --include='*.bash' --include='*.js' --include='*.ts' --include='*.json' . ; then
            echo "❌ Found 'cd ... && npm' usage. Use 'npm <cmd> -w <workspace>' from repo root."
            exit 1
          fi
```
