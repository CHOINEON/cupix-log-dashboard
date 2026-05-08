const SIMULATED_DELAY_MS = 3_000;

export async function fetchLogs(signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(import.meta.env.BASE_URL + 'logs.json', { signal });
  if (!response.ok) {
    throw new Error(`Failed to load logs: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, SIMULATED_DELAY_MS);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(t);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true },
      );
    }
  });
  return data;
}
