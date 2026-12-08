import { afterEach, describe, expect, it, vi } from "vitest";
import { submitFeedback } from "./feedbackService.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("submitFeedback", () => {
  it("resolves with the backend message on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ message: "Reporte registrado correctamente" }),
      }),
    );

    const result = await submitFeedback({
      kind: "error",
      message: "Mensaje de prueba",
      device_id: "device",
    });

    expect(result.message).toBe("Reporte registrado correctamente");
  });

  it("rejects with the backend message key on 400", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          message: ["Ensure this field has at least 10 characters."],
        }),
      }),
    );

    await expect(submitFeedback({})).rejects.toThrow(
      "Ensure this field has at least 10 characters.",
    );
  });

  it("rejects with a readable message when the body is not JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => {
          throw new SyntaxError("Unexpected token <");
        },
      }),
    );

    await expect(submitFeedback({})).rejects.toThrow(/enviar el reporte/i);
  });
});