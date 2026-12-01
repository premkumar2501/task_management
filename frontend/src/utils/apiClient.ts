export const AUTH_TOKEN_KEY = "taskflow-token";
export const AUTH_USER_KEY = "taskflow-user";

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
  status: number;
}

interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  headers?: HeadersInit;
  redirectOnUnauthorized?: boolean;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

function getRequestUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
}

function getErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === "object" && payload !== null) {
    const body = payload as {
      message?: unknown;
      errors?: unknown;
    };
    if (typeof body.message === "string") {
      if (Array.isArray(body.errors)) {
        const details = body.errors
          .map((item: unknown) => {
            if (typeof item !== "object" || item === null) return null;
            const error = item as { field?: unknown; message?: unknown };
            if (typeof error.message !== "string") return null;
            return typeof error.field === "string"
              ? `${error.field}: ${error.message}`
              : error.message;
          })
          .filter((message): message is string => message !== null);
        if (details.length > 0) return `${body.message} ${details.join(" ")}`;
      }
      return body.message;
    }
  }
  return `Request failed with status ${status}.`;
}

function isBodyInit(value: unknown): value is BodyInit {
  return (
    typeof value === "string" ||
    value instanceof Blob ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer
  );
}

export async function apiClient<T>(
  url: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  try {
    const headers = new Headers(options.headers);
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let body: BodyInit | undefined;
    if (options.body !== undefined && options.body !== null) {
      if (isBodyInit(options.body)) {
        body = options.body;
      } else {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(options.body);
      }
    }

    const response = await fetch(getRequestUrl(url), {
      method: options.method ?? "GET",
      headers,
      body,
    });
    const responseText = await response.text();
    let payload: unknown = null;
    if (responseText) {
      try {
        payload = JSON.parse(responseText) as unknown;
      } catch {
        payload = responseText;
      }
    }

    if (response.status === 401 && options.redirectOnUnauthorized !== false) {
      try {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      } catch (error) {
        console.error("Unable to clear the saved authentication session.", error);
      }
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    if (!response.ok) {
      return {
        data: null,
        error: getErrorMessage(payload, response.status),
        status: response.status,
      };
    }

    return { data: payload as T | null, error: null, status: response.status };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error.message
          : "Unable to complete the request.",
      status: 0,
    };
  }
}
