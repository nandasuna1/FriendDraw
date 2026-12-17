---
agent: agent
description: D1 slice 2, package the app in Docker
---
Build D1 slice 2: a Docker image runs the production app with a persistent SQLite volume.
Follow the stack and structure in copilot-instructions.md.
Read specs/D1-deploy.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Container
- Add a multi-stage Dockerfile that builds the React app and installs/runs the server.
- Build native better-sqlite3 dependencies inside the image.
- Default PORT, HOST, DB_PATH, and NODE_ENV for the container.
- Add a mounted-volume/local Docker run script or command in the existing package scripts.
- Confirm the container starts and `/api/health` responds.

Step 2: Persistence smoke test
- Run the container locally with `/data` mounted to a local folder.
- Create a room with at least two people, stop/restart the container, and confirm the room remains.
- Remove only temporary container and named test files after verification.

Step 3: Final verification
- Run lint, typecheck, test, and e2e.
- Confirm D3 is covered locally for data persistence.
- Confirm no Fly resources or live deployment actions are introduced.

Done when:
- Docker builds successfully.
- The app starts in the container on one origin.
- SQLite survives a container restart through a mounted `/data` volume.
- lint, typecheck, test, and e2e pass.
- Slice 2 is marked [x] in specs/D1-deploy.md "Build order".

Out of scope:
- Fly.io configuration or deployment.
- CI deploy pipeline or live Playwright checks.
