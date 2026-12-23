export async function settle<T>(promise: Promise<T>) {
  try {
    return { ok: true, data: await promise } as const;
  } catch (error) {
    return { ok: false, error } as const;
  }
}
