const BASE = (import.meta.env?.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

export const getUser = () => JSON.parse(localStorage.getItem("user") || "null");

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("auth"));
}

// Every backend call goes through here: adds the token and turns errors into messages.
async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  const isFile = body instanceof FormData;
  if (body && !isFile) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE}/api${path}`, {
    method, headers, body: body && !isFile ? JSON.stringify(body) : body
  });
  if (res.status === 401 && token) logout();
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}));
    const message = Array.isArray(detail) ? detail.map(d => `${d.loc.at(-1)}: ${d.msg}`).join(", ") : detail;
    const error = new Error(message || "Request failed");
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
}

// mode is "login" or "register"
export async function authenticate(mode, data) {
  const result = await request(`/auth/${mode}`, { method: "POST", body: data });
  localStorage.setItem("token", result.access_token);
  localStorage.setItem("user", JSON.stringify(result.user));
  window.dispatchEvent(new Event("auth"));
}

export const getCategories = () => request("/categories");

// Convert backend field names into the names the pages use.
async function toView(reports) {
  const categories = await getCategories();
  return reports.map(r => ({
    ...r,
    type: r.report_type.toLowerCase(),
    category: categories.find(c => c.id === r.category_id)?.name || "Other",
    location: r.location_text,
    date: r.event_date,
    image: r.images[0] ? BASE + r.images[0].url : ""
  }));
}

export const getReports = async () => toView(await request("/reports?limit=100"));
export const getReportById = async id => (await toView([await request(`/reports/${id}`)]))[0];

export const createReport = form => request("/reports", {
  method: "POST",
  body: {
    report_type: form.type.toUpperCase(),
    category_id: Number(form.category),
    title: form.title,
    description: form.description,
    event_date: form.date,
    location_text: form.location
  }
});

export function uploadImage(reportId, file) {
  const body = new FormData();
  body.append("file", file);
  return request(`/reports/${reportId}/images`, { method: "POST", body });
}

export const getMatches = id => request(`/reports/${id}/matches`);
export const getClaims = id => request(`/reports/${id}/claims`);
export const submitClaim = (id, details) => request(`/reports/${id}/claims`, { method: "POST", body: { details } });
export const decideClaim = (id, status) => request(`/claims/${id}`, { method: "PATCH", body: { status } });
