export type FrontendEnv = Readonly<{
  apiBaseUrl: string;
  appName: string;
}>;

function normalizeBaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (trimmed === '') {
    return '';
  }
  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
}

export function getFrontendEnv(): FrontendEnv {
  return Object.freeze({
    apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL as string | undefined),
    appName: ((import.meta.env.VITE_APP_NAME as string | undefined) ?? 'EVENTVERSE AI').trim(),
  });
}
