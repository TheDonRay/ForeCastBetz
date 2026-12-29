# ForeCastBetz

Weather market analyzer, built to learn job queues and gRPC, and more of system design. 
See README.md for the architecture and roadmap.

## Commands (run from backend/)

- `npm run dev`: start the API
- `npm run lint`: check the code
- `npm test`: run the tests
- `npm run format`: format with Prettier

## Structure

- `routes/`: connect URLs to controllers, nothing else
- `controllers/`: read req, validate, call a service, send the response
- `services/`: the actual work, never touches req or res
- `app.js` builds the app, `server.js` starts it

## Rules

- Use Pino, never `console.log`. Use `req.log` when there is a request.
- Include `.js` in relative imports.
- The API path is `/analysis`, not `/analyses`.
- Name unused Express parameters `req` and `next`, not `_req` or `_next`.
- Add or update tests when behavior changes.
- Never commit `.env` or secrets.

## Workflow

- Work on a branch and open a PR. Never push to main.
- Run lint and tests before saying a task is done.
- If there is a spec in `docs/specs/`, follow it and don't build extras.

## Leave to the owner

- Don't write the BullMQ flow or gRPC code unless asked. Explain and review instead. Since it's something new I want to be able to learn it and implement it with the help that you provide.
