import { describe, it, expect } from "vitest";
import { Analysis } from "../models/analysis.model.js";

const validFields = { market_id: "KXHIGHNY-26DEC25-T45", date: "2026-12-25" };

// validate() only checks the schema's rules, so these tests need no database.
describe("Analysis model", () => {
  it("fills in a string id and the queued status", async () => {
    const analysis = new Analysis(validFields);
    await analysis.validate();

    expect(analysis._id).toBeTypeOf("string");
    expect(analysis.status).toBe("queued");
  });

  it("gives each analysis a different id", () => {
    expect(new Analysis(validFields)._id).not.toBe(
      new Analysis(validFields)._id,
    );
  });

  it.each(["market_id", "date"])("rejects a missing %s", async (field) => {
    const analysis = new Analysis({ ...validFields, [field]: undefined });

    await expect(analysis.validate()).rejects.toHaveProperty(
      `errors.${field}.kind`,
      "required",
    );
  });

  it.each(["queued", "running", "done", "failed"])(
    "accepts the status %s",
    async (status) => {
      const analysis = new Analysis({ ...validFields, status });

      await expect(analysis.validate()).resolves.not.toThrow();
    },
  );

  it("rejects a status outside the allowed list", async () => {
    const analysis = new Analysis({ ...validFields, status: "nope" });

    await expect(analysis.validate()).rejects.toHaveProperty(
      "errors.status.kind",
      "enum",
    );
  });
});
