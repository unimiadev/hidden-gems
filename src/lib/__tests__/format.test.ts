import { describe, expect, it } from "vitest";
import {
  formatCompact,
  formatFull,
  parseListenerInput,
} from "@/lib/format";

describe("formatCompact", () => {
  it("formats thousands below 10K with a full number", () => {
    expect(formatCompact(9_400)).toBe("9,400");
  });

  it("formats K values", () => {
    expect(formatCompact(47_200)).toBe("47.2K");
    expect(formatCompact(20_000)).toBe("20K");
  });

  it("formats M values", () => {
    expect(formatCompact(1_240_000)).toBe("1.2M");
    expect(formatCompact(3_000_000)).toBe("3M");
  });

  it("handles zero and junk gracefully", () => {
    expect(formatCompact(0)).toBe("0");
    expect(formatCompact(-5)).toBe("0");
    expect(formatCompact(NaN)).toBe("0");
  });
});

describe("formatFull", () => {
  it("adds separators", () => {
    expect(formatFull(50_000)).toBe("50,000");
    expect(formatFull(1_234_567)).toBe("1,234,567");
  });
});

describe("parseListenerInput", () => {
  it("parses plain numbers and separators", () => {
    expect(parseListenerInput("50000")).toBe(50_000);
    expect(parseListenerInput("50,000")).toBe(50_000);
  });

  it("parses k/m suffixes case-insensitively", () => {
    expect(parseListenerInput("20k")).toBe(20_000);
    expect(parseListenerInput("1.2M")).toBe(1_200_000);
  });

  it("rejects junk", () => {
    expect(parseListenerInput("")).toBeNull();
    expect(parseListenerInput("abc")).toBeNull();
    expect(parseListenerInput("-4k")).toBeNull();
  });
});
