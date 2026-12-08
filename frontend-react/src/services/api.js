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
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = {
    ...(body !== undefined && !isFormData
      ? { "Content-Type": "application/json" }
      : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    ...(body !== undefined
      ? { body: isFormData ? body : JSON.stringify(body) }
      : {}),
  });

  const rawText = await response.text().catch(() => "");
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    if (auth && token && (response.status === 401 || response.status === 403)) {
      unauthorizedHandler?.();
      throw new ApiError(
        "Your session has expired. Please log in again.",
        response.status,
        data
      );
    }

    const fallbackMessage =
      response.status === 404
        ? `API route not found (404) at ${API_BASE_URL}${path}. Please restart or redeploy your backend server.`
        : `Request failed (HTTP ${response.status}). Please try again.`;

    throw new ApiError(
      data.message || fallbackMessage,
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
  googleLogin: (credential) =>
    apiRequest("/auth/google", {
      method: "POST",
      auth: false,
      body: { credential },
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

export const analyzerApi = {
  getStatus: () => apiRequest("/analyzer/status"),
  getHistory: () => apiRequest("/analyzer/history"),
  deleteHistory: (id) =>
    apiRequest(`/analyzer/history/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  analyzeUpload: (formData) =>
    apiRequest("/analyzer/analyze-upload", {
      method: "POST",
      body: formData,
    }),
  analyzeSaved: (payload) =>
    apiRequest("/analyzer/analyze-saved", {
      method: "POST",
      body: payload,
    }),
};
