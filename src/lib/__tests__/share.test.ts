import { expect, it } from "vitest";
import { readSelection, sharePath, rangeLabel, type SharedDiscovery } from "../share";

const original: SharedDiscovery = {
  version: 1, locale: "pt-BR", bridge: "lastfm", range: { min: 10000, max: 50000 },
  seed: { id: "abc", name: "Nação Zumbi" },
  artists: [{ id: "def", name: "Céu" }, { id: "ghi", name: "世界" }],
};

it("keeps the original order, names and range through the shared URL", () => {
  const token = sharePath(original).split("/").pop()!;
  expect(readSelection(token)).toEqual(original);
  expect(rangeLabel(original)).toBe("10.000 – 50.000 ouvintes");
});

it("rejects broken links and unknown formats", () => {
  expect(readSelection("!")).toBeNull();
  expect(readSelection(Buffer.from(JSON.stringify({ ...original, version: 2 })).toString("base64url"))).toBeNull();
});
