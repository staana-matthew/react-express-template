export function request(
  baseUrl: string,
  path: string,
  init?: RequestInit
): Promise<Response> {
  return fetch(new URL(path, baseUrl), init);
}
