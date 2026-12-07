# CI/CD Deployment Fix: GitHub Pages Deployments Page Not Updating

## Context

The repository's GitHub Pages deployment pipeline builds and deploys correctly — Settings/Pages shows the live site reflecting the latest changes — but the **GitHub Deployments page** does not show recent deployments.

The deployment workflow lives at `.github/workflows/deploy.yml` and is configured to trigger on pushes and pull requests to the `prod` branch only.

## Current State

- **Workflow**: `.github/workflows/deploy.yml`
- **Trigger branches**: `prod` only
- **Deploy jobs**: `build` → `deploy`
- **Actions used**: `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`
- **Branches**: `main` (development) and `prod` (release), both protected and actively used
- **Release process**: Manual merge `main → prod` (via GitHub PR or `git` CLI), then push `prod`
- **Deployment environments**: None configured in the workflow (`environment:` block is missing)
- **Result**: Settings/Pages displays the latest site correctly, but the Deployments page on GitHub.com is stale or empty

## Root Cause

The `deploy` job does not declare a `environment:` block. GitHub's Deployments page only lists deployments tied to a named deployment environment. Without it, GitHub Pages can still serve the latest artifact (which is why Settings/Pages looks correct), but no deployment record is created on the Deployments page.

Additionally, deploying from a long-lived `prod` branch via manual `main → prod` merges creates merge commits that GitHub Actions may not attribute cleanly to deployment events, further contributing to the missing Deployments page entries.

## Fixes

1. **Add GitHub Environment to the deploy job**
   - Add an `environment:` block to the `deploy` job in `.github/workflows/deploy.yml` (e.g., `github-pages` or `production`), and create the corresponding environment in GitHub repo Settings → Environments.
   - Include `url: ${{ steps.deployment.outputs.page_url }}` so the environment shows the live page link.

2. **Stop deploying from a long-lived `prod` branch; deploy from `main`**
   - Change the workflow trigger to `push: branches: [main]`.
   - Make `main` the only deployable branch (trunk-based deployment).
   - Delete or retire the long-lived `prod` branch. Use PR reviews as the quality gate instead of manual merges.

3. **Automate the release instead of manual `git merge` + `git push`**
   - Remove the manual merge step.
   - Let the workflow deploy automatically on every merge to `main`.
   - Optionally add a `workflow_dispatch` trigger with a required reviewer on the `production` environment for intentional, audited manual deployments.
