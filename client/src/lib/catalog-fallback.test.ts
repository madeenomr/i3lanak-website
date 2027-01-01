import { describe, expect, it } from "vitest";
import { loadCatalogWithFallback, withCatalogFallback } from "@/lib/catalog-fallback";

describe("catalog fallback", () => {
  const defaults = ["starter package"];

  it("shows defaults before the catalog has been initialized", () => {
    expect(withCatalogFallback([], defaults, false)).toEqual(defaults);
  });

  it("keeps an intentionally empty published catalog empty after initialization", () => {
    expect(withCatalogFallback([], defaults, true)).toEqual([]);
  });

  it("prefers published Firestore records over defaults", () => {
    const published = ["owner package"];
    expect(withCatalogFallback(published, defaults, false)).toEqual(published);
  });

  it("does not restore defaults after an initialized catalog read fails", async () => {
    const readError = new Error("temporary Firestore failure");
    let reportedError: unknown;
    const result = await loadCatalogWithFallback(
      () => Promise.reject(readError),
      async () => true,
      defaults,
      (error) => { reportedError = error; },
    );

    expect(result).toEqual([]);
    expect(reportedError).toBe(readError);
  });

  it("keeps defaults available on a read failure only when the marker confirms setup has not run", async () => {
    const result = await loadCatalogWithFallback(
      () => Promise.reject(new Error("temporary Firestore failure")),
      async () => false,
      defaults,
      () => undefined,
    );

    expect(result).toEqual(defaults);
  });

  it("fails closed if both catalog and initialization marker reads fail", async () => {
    const result = await loadCatalogWithFallback(
      () => Promise.reject(new Error("catalog unavailable")),
      () => Promise.reject(new Error("marker unavailable")),
      defaults,
      () => undefined,
    );

    expect(result).toEqual([]);
  });
});
