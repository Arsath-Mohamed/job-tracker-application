# Contributing

Thank you for contributing to **Job Application Tracker**!

## Development Workflow

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. Install frontend dependencies:
   ```bash
   cd frontend && npm install
   ```
4. Make your changes and verify all checks pass before opening a pull request:
   ```bash
   # Backend tests
   npm test

   # Frontend tests & build
   cd frontend
   npm test -- --watchAll=false
   npm run build
   ```
5. Open a Pull Request using the PR template. All PRs must pass the GitHub Actions CI workflow.
