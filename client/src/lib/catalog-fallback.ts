export function withCatalogFallback<T>(items: T[], fallback: T[], initialized: boolean): T[] {
  if (items.length > 0 || initialized) return items;
  return fallback;
}

export async function loadCatalogWithFallback<T>(
  readItems: () => Promise<T[]>,
  hasInitialized: () => Promise<boolean>,
  fallback: T[],
  onError: (error: unknown) => void,
): Promise<T[]> {
  try {
    const items = await readItems();
    if (items.length > 0) return items;
    return withCatalogFallback(items, fallback, await hasInitialized());
  } catch (error) {
    onError(error);
    try {
      return (await hasInitialized()) ? [] : fallback;
    } catch {
      return [];
    }
  }
}
