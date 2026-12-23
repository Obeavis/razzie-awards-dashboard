export function failing(error: Error) {
  return async (): Promise<never> => {
    throw error;
  };
}
