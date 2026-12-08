import { afterEach, describe, expect, it, vi } from "vitest";
import { copyTextToClipboard } from "./clipboard.js";

const setNavigator = (value) => {
  Object.defineProperty(globalThis, "navigator", {
    value,
    configurable: true,
    writable: true,
  });
};

afterEach(() => {
  delete globalThis.document;
});

describe("copyTextToClipboard", () => {
  it("writes the text with the Clipboard API when available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator({ clipboard: { writeText } });

    const ok = await copyTextToClipboard("012133029950662638");

    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("012133029950662638");
  });

  it("falls back to execCommand when the Clipboard API is missing", async () => {
    setNavigator({});
    const execCommand = vi.fn().mockReturnValue(true);
    const textarea = {
      value: "",
      style: {},
      setAttribute: () => {},
      select: () => {},
    };
    globalThis.document = {
      createElement: () => textarea,
      body: { appendChild: () => {}, removeChild: () => {} },
      execCommand,
    };

    const ok = await copyTextToClipboard("012133029950662638");

    expect(ok).toBe(true);
    expect(textarea.value).toBe("012133029950662638");
    expect(execCommand).toHaveBeenCalledWith("copy");
  });
});