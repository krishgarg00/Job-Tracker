const RAW_API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "");

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function apiRequest(path, options = {}) {
  const { auth = true, headers = {}, body, ...rest } = options;
  const token = auth ? sessionStorage.getItem("token") : null;

  const requestHeaders = {
    ...(body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (auth && token && (response.status === 401 || response.status === 403)) {
      unauthorizedHandler?.();
      throw new ApiError(
        "Your session has expired. Please log in again.",
        response.status,
        data
      );
    }

    throw new ApiError(
      data.message || "Request failed. Please try again.",
      response.status,
      data
    );
  }

  return data;
}

export const authApi = {
  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      auth: false,
      body: credentials,
    }),
  signup: (payload) =>
    apiRequest("/auth/signup", {
      method: "POST",
      auth: false,
      body: payload,
    }),
};

export const applicationsApi = {
  getAll: () => apiRequest("/applications"),
  getById: (id) => apiRequest(`/applications/${encodeURIComponent(id)}`),
  create: (payload) =>
    apiRequest("/applications", {
      method: "POST",
      body: payload,
    }),
  update: (id, payload) =>
    apiRequest(`/applications/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: payload,
    }),
  remove: (id) =>
    apiRequest(`/applications/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const resumesApi = {
  getAll: () => apiRequest("/resumes"),
  getById: (id) => apiRequest(`/resumes/${encodeURIComponent(id)}`),
  create: (payload) =>
    apiRequest("/resumes", {
      method: "POST",
      body: payload,
    }),
  update: (id, payload) =>
    apiRequest(`/resumes/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: payload,
    }),
  remove: (id) =>
    apiRequest(`/resumes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
