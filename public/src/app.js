// app.js : "dirigen" aplikasi. Event user -> panggil API -> simpan ke state -> gambar ulang.

import { getPlantById, getPlants, setCategories, setPlants } from "./data/state.js";
import { buildPlantData, filterPlants, getStats, getToday, toDateString, validatePlantForm } from "./utils/helpers.js";
import { createPlant, deletePlant, fetchCategories, fetchPlants, updatePlant, waterPlant } from "./utils/api.js";
import {
  clearFormErrors, fillForm, focusNameField, renderCategoryOptions, renderListError, renderPlantList,
  renderStats, resetForm, setFormMode, setSubmitting, showFormErrors, showLoading, showMessage,
} from "./ui/render.js";

const form = document.querySelector("#plant-form");
const searchInput = document.querySelector("#search");
const statusFilter = document.querySelector("#status-filter");

let editingId = null; // null = mode tambah, angka = sedang edit tanaman dengan id tsb
let isBusy = false;   // mencegah klik ganda saat request berjalan
const filters = { keyword: "", status: "all" };

const refresh = () => {
  const allPlants = getPlants();
  renderStats(getStats(allPlants));
  renderPlantList(filterPlants(allPlants, filters), handlers, allPlants.length > 0);
};

// Ambil ulang daftar tanaman dari server, lalu gambar ulang.
const reloadPlants = async () => {
  setPlants(await fetchPlants());
  refresh();
};

// Pembungkus request: satu tempat untuk try...catch...finally.
const runTask = async (task) => {
  if (isBusy) {
    showMessage("Tunggu sebentar, proses sebelumnya belum selesai.", "info");
    return;
  }
  isBusy = true;
  try {
    await task();
  } catch (error) {
    showMessage(error.message, "error"); // pesan dari server / jaringan ditampilkan ke user
  } finally {
    isBusy = false;
  }
};

const exitEditMode = () => {
  editingId = null;
  setFormMode(false);
  resetForm();
};

// ---------- Event handlers ----------
const handleSubmit = async (event) => {
  event.preventDefault();

  const values = Object.fromEntries(new FormData(form));
  const errors = validatePlantForm(values); // validasi cepat di browser (server tetap memvalidasi ulang)
  if (Object.keys(errors).length > 0) {
    showFormErrors(errors);
    return;
  }
  clearFormErrors();

  const plantData = buildPlantData(values);
  const isEditing = editingId !== null;

  await runTask(async () => {
    setSubmitting(true);
    showMessage("Menyimpan ke server...", "info");
    try {
      if (isEditing) await updatePlant(editingId, plantData);
      else await createPlant(plantData);

      exitEditMode();
      await reloadPlants();
      showMessage(`"${plantData.name}" berhasil ${isEditing ? "diperbarui" : "ditambahkan"}.`, "success");
    } finally {
      setSubmitting(false);
    }
  });
};

const handleEdit = (id) => {
  const plant = getPlantById(id);
  if (!plant) return;
  editingId = id;
  fillForm(plant);
  clearFormErrors();
  setFormMode(true);
  focusNameField();
};

const handleDelete = async (id) => {
  const plant = getPlantById(id);
  if (!plant || !window.confirm(`Hapus "${plant.name}" dari daftar?`)) return;

  await runTask(async () => {
    showMessage("Menghapus...", "info");
    await deletePlant(id);
    if (editingId === id) exitEditMode();
    await reloadPlants();
    showMessage(`"${plant.name}" dihapus.`, "success");
  });
};

const handleWater = async (id) => {
  const plant = getPlantById(id);
  if (!plant) return;

  await runTask(async () => {
    showMessage("Menyimpan penyiraman...", "info");
    await waterPlant(id, toDateString(getToday()));
    await reloadPlants();
    showMessage(`"${plant.name}" sudah disiram hari ini.`, "success");
  });
};

const handlers = { onEdit: handleEdit, onDelete: handleDelete, onWater: handleWater };

// ---------- Inisialisasi ----------
const init = async () => {
  resetForm();
  setFormMode(false);
  showLoading();

  try {
    // Promise.all: dua request berjalan BERSAMAAN, bukan satu per satu.
    const [plants, categories] = await Promise.all([fetchPlants(), fetchCategories()]);
    setPlants(plants);
    setCategories(categories);
    renderCategoryOptions(categories);
    refresh();
  } catch (error) {
    showMessage(error.message, "error");
    renderListError("Data gagal dimuat. Cek server lalu muat ulang halaman.");
  }
};

form.addEventListener("submit", handleSubmit);
document.querySelector("#cancel-button").addEventListener("click", exitEditMode);
searchInput.addEventListener("input", () => { filters.keyword = searchInput.value; refresh(); });
statusFilter.addEventListener("change", () => { filters.status = statusFilter.value; refresh(); });

init();
