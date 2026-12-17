// api.js : satu-satunya file yang bicara dengan backend lewat fetch().
// Menggantikan asyncSim.js dari week 1 (server palsu -> server asli).

export const API_BASE_URL = "http://localhost:3000/api";

const request = async (path, { method = "GET", body } = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch hanya gagal total kalau server mati / tidak terjangkau / diblokir CORS
    throw new Error("Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.");
  }

  if (response.status === 204) return null; // 204 No Content: tidak ada body untuk dibaca

  const result = await response.json().catch(() => null);

  // fetch TIDAK melempar error untuk status 400/404/500, jadi kita cek response.ok sendiri.
  if (!response.ok) {
    const details = result?.errors ? ` ${Object.values(result.errors).join(" ")}` : "";
    throw new Error(`${result?.message ?? `Request gagal (${response.status}).`}${details}`);
  }
  return result.data;
};

export const fetchPlants = () => request("/plants");
export const fetchCategories = () => request("/categories");
export const createPlant = (data) => request("/plants", { method: "POST", body: data });
export const updatePlant = (id, data) => request(`/plants/${id}`, { method: "PUT", body: data });
export const waterPlant = (id, lastWatered) => request(`/plants/${id}`, { method: "PATCH", body: { lastWatered } });
export const deletePlant = (id) => request(`/plants/${id}`, { method: "DELETE" });
