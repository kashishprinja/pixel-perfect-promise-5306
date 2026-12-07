import { describe, expect, it } from "vitest";
import { validatePersonalisedText } from "./personalisation";

describe("personalised text validation", () => {
  it("allows ordinary perfume names and Hindi names", () => {
    expect(validatePersonalisedText("Velvet Dusk", true).valid).toBe(true);
    expect(validatePersonalisedText("मेरी खुशबू", true).valid).toBe(true);
  });

  it("enforces the 20-character limit", () => {
    expect(validatePersonalisedText("A".repeat(21)).message).toContain("20");
  });

  it("blocks English abuse with spaces and leetspeak", () => {
    expect(validatePersonalisedText("f.u.c.k").valid).toBe(false);
    expect(validatePersonalisedText("b1tch").valid).toBe(false);
  });

  it("blocks Hindi and Hinglish abuse", () => {
    expect(validatePersonalisedText("मादरचोद").valid).toBe(false);
    expect(validatePersonalisedText("m@d@rch0d").valid).toBe(false);
  });

  it("requires a perfume name but permits an empty engraving", () => {
    expect(validatePersonalisedText("", true).valid).toBe(false);
    expect(validatePersonalisedText("").valid).toBe(true);
  });
});
