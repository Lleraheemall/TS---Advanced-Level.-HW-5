/** Generic function to find an item by id in a readonly collection */
export function findById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string
): T | undefined {
  return items.find((item) => item.id === id);
}
