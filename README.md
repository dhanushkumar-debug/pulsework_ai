# Pulseworks

## CI/CD

GitHub Actions runs linting, backend tests, and a frontend build on pull requests
to `main`, pushes to `main`, and manual runs. The Snyk job scans dependency
manifests and lockfiles and fails on high or critical vulnerabilities. Add a
repository Actions secret named `SNYK_TOKEN`; Snyk is skipped for pull requests
from forks because GitHub does not provide secrets to those workflows.

The workflow does not use a production JWT secret. Backend tests use a
test-only secret, and the Render Blueprint generates `JWT_SECRET` for the
deployed service. Keep production credentials in the deployment environment,
not in the repository or CI logs.

The Render service defined in `render.yaml` can continue deploying from its
connected Git repository when changes are pushed.
