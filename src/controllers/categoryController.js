import prisma from "../utils/prismaClient.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/response.js";

// _count = jumlah tanaman per kategori (tanpa mengambil seluruh datanya)
const withCount = { _count: { select: { plants: true } } };

export const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({ include: withCount, orderBy: { id: "asc" } });
    sendSuccess(res, categories, "Daftar kategori berhasil diambil.");
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const category = await prisma.category.findUnique({
      where: { id },
      include: { plants: { select: { id: true, name: true } } }, // sertakan daftar tanamannya
    });
    if (!category) throw new AppError(`Kategori dengan id ${id} tidak ditemukan.`, 404);
    sendSuccess(res, category, "Detail kategori berhasil diambil.");
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const category = await prisma.category.create({
      data: { name: name.trim(), description: description?.trim() || null },
    });
    sendSuccess(res, category, "Kategori berhasil ditambahkan.", 201);
  } catch (error) {
    next(error);
  }
};

// Dipakai untuk PUT dan PATCH: hanya field yang dikirim yang diubah.
export const updateCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;
    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (description !== undefined) data.description = description?.trim() || null;

    const category = await prisma.category.update({ where: { id }, data });
    sendSuccess(res, category, "Kategori berhasil diperbarui.");
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const plantCount = await prisma.plant.count({ where: { categoryId: id } });
    if (plantCount > 0) {
      throw new AppError(`Kategori masih memiliki ${plantCount} tanaman. Pindahkan atau hapus tanamannya dulu.`, 409);
    }
    await prisma.category.delete({ where: { id } });
    res.status(204).send(); // 204 = berhasil, tanpa isi
  } catch (error) {
    next(error);
  }
};
