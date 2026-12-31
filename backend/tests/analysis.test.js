import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
  afterEach,
} from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { Analysis } from "../models/analysis.model.js";

const validBody = { market_id: "KXHIGHNY-26DEC25-T45", date: "2026-12-25" };

beforeAll(connectDB); // once, before all the tests
// Start every test with an empty database, so tests can't affect each other.
beforeEach(async () => {
  await Analysis.deleteMany({});
});

afterAll(disconnectDB); // once, after all the tests

describe("POST /analysis", () => {
  it("returns 202 with an id and status", async () => {
    const res = await request(app).post("/analysis").send(validBody);

    expect(res.status).toBe(202);
    expect(res.body.id).toBeTypeOf("string");
    expect(res.body.status).toBe("queued");
  });

  it("saves the analysis with the id it returned", async () => {
    const res = await request(app).post("/analysis").send(validBody);
    const saved = await Analysis.findById(res.body.id);

    expect(saved).toMatchObject({ ...validBody, status: "queued" });
  });

  it.each(["market_id", "date"])(
    "saves nothing when %s is missing",
    async (field) => {
      const res = await request(app)
        .post("/analysis")
        .send({ ...validBody, [field]: undefined });

      expect(res.status).toBe(400);
      expect(await Analysis.countDocuments()).toBe(0);
    },
  );

  it("returns 400 when date is missing", async () => {
    const res = await request(app)
      .post("/analysis")
      .send({ market_id: validBody.market_id });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("market_id or date missing");
  });
});

describe("GET /analysis/:id", () => {
  it("returns the analysis that was created", async () => {
    // create one first, so there is a real id to look up
    const created = await request(app).post("/analysis").send(validBody);
    const res = await request(app).get(`/analysis/${created.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.body.id, ...validBody });
  });

  it("does not expose MongoDB's own fields", async () => {
    const created = await request(app).post("/analysis").send(validBody);
    const res = await request(app).get(`/analysis/${created.body.id}`);

    // toEqual fails on any extra field, such as _id or __v
    expect(res.body).toEqual({
      id: created.body.id,
      ...validBody,
      status: "queued",
    });
  });

  it("returns 404 for an unknown id", async () => {
    const res = await request(app).get("/analysis/fake-id");

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Analysis not found");
  });
});

describe("when MongoDB is down", () => {
  beforeEach(disconnectDB);
  afterEach(connectDB); // reconnect for the next test

  it("POST /analysis returns 503", async () => {
    const res = await request(app).post("/analysis").send(validBody);

    expect(res.status).toBe(503);
    expect(res.body.error).toBeTypeOf("string");
  }, 2000);

  it("GET /analysis/:id returns 503", async () => {
    const res = await request(app).get("/analysis/fake-id");

    expect(res.status).toBe(503);
    expect(res.body.error).toBeTypeOf("string");
  }, 2000);
});
