/**
 * Loại bỏ các trường (keys) khỏi object.
 *
 * @param obj   Object nguồn
 * @param keys  Danh sách các khóa cần bỏ
 * @returns     Object mới, không chứa các khóa đã cho
 */
export function omitFields<
  T extends Record<string, unknown>,
  K extends keyof T
>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };

  for (const key of keys) {
    if (key in result) {
      delete (result as Record<string, unknown>)[key as string];
    }
  }

  return result as Omit<T, K>;
}
