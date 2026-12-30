const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
const STORAGE_KEY = "findit_portal_reports";

function readLocalReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLocalReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

async function imageToDataUrl(file) {
  if (!file) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

/*
 * API mode expects:
 * GET    /reports
 * GET    /reports/:id
 * POST   /reports (JSON body)
 *
 * If VITE_API_BASE_URL is empty, the app uses localStorage so it can
 * run as a frontend-only demo without a backend.
 */
export async function getReports() {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/reports`);
    if (!response.ok) throw new Error("Could not load reports from the server.");
    return response.json();
  }
  return readLocalReports().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getReportById(id) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/reports/${encodeURIComponent(id)}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Could not load this report.");
    return response.json();
  }
  return readLocalReports().find(report => String(report.id) === String(id)) || null;
}

export async function createReport(data) {
  const image = await imageToDataUrl(data.image);
  const payload = {
    ...data,
    image,
    id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
    createdAt: new Date().toISOString()
  };
  delete payload.imageFile;

  if (API_BASE) {
    const response = await fetch(`${API_BASE}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error("The server could not save your report.");
    return response.json();
  }

  const reports = readLocalReports();
  reports.unshift(payload);
  try {
    saveLocalReports(reports);
  } catch {
    throw new Error("Browser storage is full. Try uploading a smaller image.");
  }
  return payload;
}
