# Save analyses in MongoDB

## Goal

Analyses are saved in MongoDB instead of an in-memory `Map`, so they survive a server restart. The API's existing responses stay the same.

## Done when

- [ ] `POST /analysis` with a valid body returns 202 with `id` and `status`, and saves a document with the same id, `market_id`, `date` and status `queued`.
- [ ] `GET /analysis/:id` returns 200 with `id`, `market_id`, `date` and `status`. MongoDB's own fields (`_id`, `__v`) are not in the response.
- [ ] An analysis created before a server restart can still be fetched afterwards.
- [ ] An unknown id, including one like `fake-id`, returns 404.
- [ ] A `POST` with a missing field still returns 400, and nothing is saved.
- [ ] The model rejects a missing `market_id` or `date`, and any status outside the allowed list.
- [ ] If MongoDB is down, `POST /analysis` and `GET /analysis/:id` return 503 with an error message within 2 seconds.
- [ ] Tests cover the points above, and lint and tests pass in CI.

## Constraints

- Use Mongoose, with MongoDB running locally through Docker Compose.
- The connection string comes from `MONGO_URI`. Add it to `.env.example` with a placeholder value.
- Keep generating ids with `randomUUID()`, and store them as a string `_id`.
- Allowed statuses: `queued`, `running`, `done`, `failed`. New analyses start as `queued`.
- Only the service layer uses the Mongoose model. Controllers and routes never touch it.
- Tests use a separate database (`forecastbetz_test`), never the development one. They use the same Mongoose model, clear the test database before each test, and need no manual setup. CI runs its own MongoDB.

## Not included

- Fetching data from Kalshi or NWS (Phase 4)
- Claude's analysis and saving its result (Phase 5)
- BullMQ, Redis and moving an analysis past `queued` (Phase 3)
- Preventing duplicate analyses for the same market and date (Phase 3)
