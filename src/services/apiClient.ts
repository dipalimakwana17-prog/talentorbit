const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== "false";

export const apiClient = {
  async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
    if (!response.ok) throw new Error((await response.text()) || "Something went wrong");
    return response.json() as Promise<T>;
  },
  get<T>(path: string) {
    return this.request<T>(path);
  },
  post<T>(path: string, data?: unknown) {
    return this.request<T>(path, { method: "POST", body: JSON.stringify(data) });
  },
  put<T>(path: string, data?: unknown) {
    return this.request<T>(path, { method: "PUT", body: JSON.stringify(data) });
  },
  patch<T>(path: string, data?: unknown) {
    return this.request<T>(path, { method: "PATCH", body: JSON.stringify(data) });
  },
  delete<T>(path: string) {
    return this.request<T>(path, { method: "DELETE" });
  },
};
