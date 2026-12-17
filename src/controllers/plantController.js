import prisma from "../utils/prismaClient.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/response.js";

// Ikut sertakan data kategori di setiap tanaman (JOIN lewat relasi).
const withCategory = { category: { select: { id: true, name: true } } };

// Kolom DATE dikembalikan Prisma sebagai Date lengkap; frontend butuh "YYYY-MM-DD".
const serialize = ({ lastWatered, ...rest }) => ({
  ...rest,
  lastWatered: lastWatered.toISOString().slice(0, 10),
});

export const getPlants = async (req, res, next) => {
  try {
    const { search, categoryId } = req.query; // contoh: /api/plants?search=mon&categoryId=1
    const where = {};
    if (search) where.name = { contains: search };
    if (categoryId) where.categoryId = Number(categoryId);

    const plants = await prisma.plant.findMany({ where, include: withCategory, orderBy: { id: "desc" } });
    sendSuccess(res, plants.map(serialize), "Daftar tanaman berhasil diambil.");
  } catch (error) {
    next(error);
  }
};

export const getPlantById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const plant = await prisma.plant.findUnique({ where: { id }, include: withCategory });
    if (!plant) throw new AppError(`Tanaman dengan id ${id} tidak ditemukan.`, 404);
    sendSuccess(res, serialize(plant), "Detail tanaman berhasil diambil.");
  } catch (error) {
    next(error);
  }
};

export const createPlant = async (req, res, next) => {
  try {
    // Ambil field satu per satu (bukan langsung req.body) agar user tidak bisa menyelundupkan field lain.
    const { name, categoryId, location, wateringInterval, lastWatered, notes } = req.body;
    const plant = await prisma.plant.create({
      data: {
        name: name.trim(),
        categoryId,
        location,
        wateringInterval,
        lastWatered: new Date(lastWatered),
        notes: notes?.trim() || null,
      },
      include: withCategory,
    });
    sendSuccess(res, serialize(plant), "Tanaman berhasil ditambahkan.", 201);
  } catch (error) {
    next(error);
  }
};

// Dipakai untuk PUT (semua field wajib) dan PATCH (sebagian field).
export const updatePlant = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, categoryId, location, wateringInterval, lastWatered, notes } = req.body;

    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (categoryId !== undefined) data.categoryId = categoryId;
    if (location !== undefined) data.location = location;
    if (wateringInterval !== undefined) data.wateringInterval = wateringInterval;
    if (lastWatered !== undefined) data.lastWatered = new Date(lastWatered);
    if (notes !== undefined) data.notes = notes?.trim() || null;

    // Jika id tidak ada, Prisma melempar error P2025 -> errorHandler mengubahnya jadi 404.
    const plant = await prisma.plant.update({ where: { id }, data, include: withCategory });
    sendSuccess(res, serialize(plant), "Tanaman berhasil diperbarui.");
  } catch (error) {
    next(error);
  }
};

export const deletePlant = async (req, res, next) => {
  try {
    await prisma.plant.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
