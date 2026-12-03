let leaving = false;

export const isLeaving = () => leaving;

export function loadPage(path: string) {
  leaving = true;
  window.location.assign(path);
  return new Promise<never>(() => {});
}

export async function leaveAfter(action: () => Promise<unknown>, path: string) {
  leaving = true;
  try {
    await action();
  } catch (error) {
    leaving = false;
    throw error;
  }
  return loadPage(path);
}
