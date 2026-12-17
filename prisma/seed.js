// seed.js : mengisi database dengan data dummy (5 kategori, 24 tanaman).
// Jalankan: npm run seed

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Tanggal "n hari yang lalu" (jam 00:00 UTC, cocok dengan kolom DATE)
const daysAgo = (n) => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - n));
};

// Tiap tanaman: [nama, lokasi, siram tiap (hari), terakhir disiram (hari lalu), catatan]
const seedData = [
  { name: "Tanaman hias daun", description: "Dipelihara karena daunnya yang cantik.", plants: [
    ["Monstera", "Dalam ruangan", 7, 9, "Suka cahaya tidak langsung."],
    ["Sirih gading", "Dalam ruangan", 5, 2, null],
    ["Calathea", "Dalam ruangan", 4, 5, "Jaga kelembapan udara."],
    ["Philodendron", "Dalam ruangan", 7, 3, null],
    ["Peace lily", "Dalam ruangan", 6, 7, "Layu = tanda haus."],
    ["Aglaonema", "Dalam ruangan", 7, 1, null],
  ]},
  { name: "Bunga", description: "Tanaman yang dipelihara untuk bunganya.", plants: [
    ["Mawar merah", "Halaman", 3, 1, null],
    ["Anggrek bulan", "Dalam ruangan", 7, 6, "Siram pagi hari."],
    ["Melati", "Halaman", 2, 3, null],
    ["Kamboja", "Halaman", 5, 2, null],
    ["Bougenville", "Halaman", 4, 5, "Butuh matahari penuh."],
  ]},
  { name: "Sukulen", description: "Tanaman penyimpan air, jarang disiram.", plants: [
    ["Lidah buaya", "Balkon", 10, 3, null],
    ["Kaktus bulat", "Balkon", 14, 10, null],
    ["Echeveria", "Balkon", 12, 4, "Jangan sampai tergenang."],
    ["Jade plant", "Dalam ruangan", 10, 8, null],
  ]},
  { name: "Herbal", description: "Bumbu dapur dan tanaman obat.", plants: [
    ["Kemangi", "Balkon", 2, 2, "Petik daun tiap minggu."],
    ["Mint", "Balkon", 2, 3, null],
    ["Rosemary", "Balkon", 5, 4, null],
    ["Serai", "Halaman", 4, 1, null],
    ["Jahe", "Halaman", 3, 5, "Tanam di pot besar."],
  ]},
  { name: "Buah dan sayur", description: "Tanaman yang bisa dipanen.", plants: [
    ["Cabai rawit", "Halaman", 2, 1, null],
    ["Tomat ceri", "Balkon", 2, 2, null],
    ["Stroberi", "Balkon", 3, 4, "Butuh pot gantung."],
    ["Terong ungu", "Halaman", 3, 3, null],
  ]},
];

const main = async () => {
  // Bersihkan dulu supaya seeder aman dijalankan berulang.
  // Plant dihapus lebih dulu karena memiliki foreign key ke Category.
  await prisma.plant.deleteMany();
  await prisma.category.deleteMany();

  for (const { name, description, plants } of seedData) {
    await prisma.category.create({
      data: {
        name,
        description,
        // nested create: Prisma otomatis mengisi categoryId
        plants: {
          create: plants.map(([plantName, location, wateringInterval, ago, notes]) => ({
            name: plantName,
            location,
            wateringInterval,
            lastWatered: daysAgo(ago),
            notes,
          })),
        },
      },
    });
  }

  const [categories, plants] = await Promise.all([prisma.category.count(), prisma.plant.count()]);
  console.log(`Seed selesai: ${categories} kategori, ${plants} tanaman.`);
};

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
