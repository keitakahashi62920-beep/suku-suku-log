const DEFAULT_ERROR_MESSAGE = "通信に失敗しました。";

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : DEFAULT_ERROR_MESSAGE;
}

export function hasStatus(error: unknown, status: number) {
  return error instanceof ApiError && error.status === status;
}

/** body を渡すと POST、省略すると GET で呼び出す。 */
export async function api<T>(url: string, body?: unknown): Promise<T> {
  const postOptions = body === undefined
    ? {}
    : {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      };
  const res = await fetch(url, { cache: "no-store", ...postOptions });
  const json = await res.json().catch(() => ({ error: "応答を取得できません。" }));
  if (!res.ok) {
    throw new ApiError(json.error || DEFAULT_ERROR_MESSAGE, res.status);
  }
  return json;
}
