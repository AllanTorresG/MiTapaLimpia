import { describe, expect, it } from "vitest";
import { validateFeedbackMessage } from "./feedback.js";

describe("validateFeedbackMessage", () => {
  it("accepts messages within the length range", () => {
    expect(validateFeedbackMessage("El mapa no carga en mi teléfono.")).toBeNull();
  });

  it("rejects messages shorter than the minimum", () => {
    expect(validateFeedbackMessage("corto")).not.toBeNull();
  });

  it("rejects messages longer than the maximum", () => {
    expect(validateFeedbackMessage("x".repeat(2001))).not.toBeNull();
  });
});