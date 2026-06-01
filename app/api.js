export function createApi(state) {
  async function api(path, options = {}) {
    const method = options.method ?? "GET";
    const token = options.token ?? state.token;
    const headers = {
      "Content-Type": "application/json"
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(path, {
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.error?.message ?? `Request failed (${response.status})`;
      const code = payload?.error?.code ?? null;
      const error = new Error(code ? `${message} [${code}]` : message);
      error.code = code;
      throw error;
    }
    return payload;
  }

  function ensureLogin() {
    if (!state.token) {
      throw new Error("請先完成登入");
    }
  }

  return {
    api,
    ensureLogin
  };
}
