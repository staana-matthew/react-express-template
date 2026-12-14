const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export interface Item {
  id: number;
  name: string;
}

export interface ApiHealth {
  status: 'loading' | 'connected' | 'unavailable';
  database?: 'connected';
}

async function request(path: string): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  const body: unknown = await response.json();

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.error === 'string'
        ? body.error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return body;
}

export async function getApiHealth(): Promise<ApiHealth> {
  const body = await request('/api/health');
  if (
    !isRecord(body) ||
    body.status !== 'connected' ||
    body.database !== 'connected'
  ) {
    throw new Error('The API returned an invalid health response.');
  }

  return { status: 'connected', database: 'connected' };
}

export async function getItems(): Promise<Item[]> {
  const body = await request('/api/items');
  if (!isRecord(body) || !Array.isArray(body.items)) {
    throw new Error('The API returned an invalid items response.');
  }

  return body.items.map((item: unknown) => {
    if (
      !isRecord(item) ||
      typeof item.id !== 'number' ||
      typeof item.name !== 'string'
    ) {
      throw new Error('The API returned an invalid item.');
    }

    return { id: item.id, name: item.name };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
