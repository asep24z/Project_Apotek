const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding database Apotek Kurnia...");

  // 1. Bersihkan data lama jika ada
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Data lama berhasil dibersihkan");

  // 2. Buat Demo Admin & Demo User
  const hashedPasswordUser = await bcrypt.hash("password123", 12);
  const hashedPasswordAdmin = await bcrypt.hash("admin123", 12);

  const demoAdmin = await prisma.user.create({
    data: {
      name: "Admin Apotek Kurnia",
      email: "admin@apotekkurnia.com",
      passwordHash: hashedPasswordAdmin,
      phone: "082115686365",
      role: "ADMIN",
      avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80",
      addressStreet: "Jl. Kolonel Singawinata No. 12",
      addressCity: "Purwakarta",
      addressProvince: "Jawa Barat",
    },
  });
  console.log(`🛡️ Demo Admin dibuat: ${demoAdmin.email} (password: admin123, role: ADMIN)`);

  const demoUser = await prisma.user.create({
    data: {
      name: "Pelanggan Kurnia",
      email: "user@apotekkurnia.com",
      passwordHash: hashedPasswordUser,
      role: "USER",
      phone: "081234567890",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      addressStreet: "Jl. Sudirman No. 45",
      addressRtrw: "002/005",
      addressVillage: "Kuningan Barat",
      addressDistrict: "Mampang Prapatan",
      addressCity: "Jakarta Selatan",
      addressProvince: "DKI Jakarta",
    },
  });
  console.log(`👤 Demo user dibuat: ${demoUser.email} (password: password123, role: USER)`);

  // 3. Buat Kategori
  const categoriesData = [
    { name: "Obat Bebas", slug: "obat-bebas", icon: "pill", colorClass: "bg-emerald-50 border-emerald-100", textColorClass: "text-emerald-700", sortOrder: 1 },
    { name: "Vitamin & Suplemen", slug: "vitamin-suplemen", icon: "sparkles", colorClass: "bg-teal-50 border-teal-100", textColorClass: "text-teal-700", sortOrder: 2 },
    { name: "Alat Kesehatan", slug: "alat-kesehatan", icon: "stethoscope", colorClass: "bg-cyan-50 border-cyan-100", textColorClass: "text-cyan-700", sortOrder: 3 },
    { name: "Susu & Nutrisi", slug: "susu-nutrisi", icon: "baby", colorClass: "bg-sky-50 border-sky-100", textColorClass: "text-sky-700", sortOrder: 4 },
    { name: "Herbal & Jamu", slug: "herbal", icon: "leaf", colorClass: "bg-green-50 border-green-100", textColorClass: "text-green-700", sortOrder: 5 },
    { name: "Vaksinasi", slug: "vaksinasi", icon: "syringe", colorClass: "bg-blue-50 border-blue-100", textColorClass: "text-blue-700", sortOrder: 6 },
    { name: "Ibu & Anak", slug: "ibu-anak", icon: "heart", colorClass: "bg-rose-50 border-rose-100", textColorClass: "text-rose-700", sortOrder: 7 },
    { name: "Kontrasepsi", slug: "kontrasepsi", icon: "shield", colorClass: "bg-slate-50 border-slate-100", textColorClass: "text-slate-700", sortOrder: 8 },
  ];

  const createdCategories = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    createdCategories[cat.slug] = created.id;
  }
  console.log(`📁 ${categoriesData.length} Kategori berhasil dibuat`);

  // 4. Buat Produk Lengkap dengan totalSold awal (untuk algoritma Terlaris)
  const productsData = [
    {
      name: "Paracetamol 500mg",
      slug: "paracetamol-500mg",
      brand: "Sanbe",
      categorySlug: "obat-bebas",
      price: 12000,
      originalPrice: 15000,
      stock: 120,
      description: "Paracetamol 500mg digunakan untuk meredakan nyeri ringan hingga sedang seperti sakit kepala, sakit gigi, serta menurunkan demam.",
      imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Promo",
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 342, // Obat terlaris nomor 1!
    },
    {
      name: "Redoxon Double Action 10 Tablet",
      slug: "redoxon-double-action-10-tablet",
      brand: "Bayer",
      categorySlug: "vitamin-suplemen",
      price: 45000,
      originalPrice: null,
      stock: 80,
      description: "Redoxon Vitamin C + Zinc membantu menjaga daya tahan tubuh dan menangkal radikal bebas. Suplemen effervescent dengan rasa jeruk yang menyegarkan.",
      imageUrl: "https://images.unsplash.com/photo-1550572017-ed240ae0a300?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Terlaris",
      deliveryOptions: JSON.stringify(["24 Menit", "1 Jam", "Reguler"]),
      totalSold: 285, // Terlaris nomor 2!
    },
    {
      name: "Amoxicillin Trihydrate 500mg",
      slug: "amoxicillin-500mg",
      brand: "Indofarma",
      categorySlug: "obat-bebas",
      price: 18000,
      originalPrice: null,
      stock: 45,
      description: "Amoxicillin adalah antibiotik penisilin golongan aminopenisilin untuk mengobati infeksi bakteri saluran pernapasan, kulit, saluran kemih, dan telinga.",
      imageUrl: "https://images.unsplash.com/photo-1577401239170-897942555fb3?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: true,
      badge: "Butuh Resep",
      deliveryOptions: JSON.stringify(["1 Jam", "Reguler"]),
      totalSold: 98,
    },
    {
      name: "Omron Digital Thermometer MC-246",
      slug: "omron-digital-thermometer-mc-246",
      brand: "Omron",
      categorySlug: "alat-kesehatan",
      price: 89000,
      originalPrice: 110000,
      stock: 25,
      description: "Termometer digital Omron MC-246 memberikan pengukuran suhu badan yang cepat, akurat, dan aman. Dapat digunakan melalui mulut, dubur, atau ketiak.",
      imageUrl: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Diskon",
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 64,
    },
    {
      name: "Minyak Kayu Putih Cap Lang 120ml",
      slug: "minyak-kayu-putih-cap-lang-120ml",
      brand: "Cap Lang",
      categorySlug: "herbal",
      price: 42000,
      originalPrice: null,
      stock: 150,
      description: "Minyak kayu putih Cap Lang meredakan gejala masuk angin, mual, perut kembung, gatal akibat gigitan serangga, serta menghangatkan tubuh.",
      imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Terlaris",
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 250, // Terlaris nomor 3!
    },
    {
      name: "Antangin JRG Herbal Cair 12s",
      slug: "antangin-jrg-herbal-cair-12s",
      brand: "Deltomed",
      categorySlug: "herbal",
      price: 21000,
      originalPrice: 24000,
      stock: 200,
      description: "Antangin JRG membantu meredakan masuk angin, meriang, perut kembung, mual, sakit kepala, dan kelelahan dengan kandungan jahe, royal jelly, dan ginseng.",
      imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Diskon",
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 180,
    },
    {
      name: "SGM Eksplor Aktif 1+ Madu 900g",
      slug: "sgm-eksplor-aktif-1-madu-900g",
      brand: "SGM",
      categorySlug: "susu-nutrisi",
      price: 92000,
      originalPrice: 98000,
      stock: 40,
      description: "Susu pertumbuhan anak usia 1-3 tahun dengan kandungan minyak ikan, omega 3 & 6, serta zat besi untuk mendukung tumbuh kembang optimal anak.",
      imageUrl: "https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Promo",
      deliveryOptions: JSON.stringify(["1 Jam", "Reguler"]),
      totalSold: 112,
    },
    {
      name: "Vaksin Influenza Imunisasi Ekspres",
      slug: "vaksin-influenza-imunisasi-ekspres",
      brand: "Sanofi Pasteur",
      categorySlug: "vaksinasi",
      price: 249000,
      originalPrice: 299000,
      stock: 15,
      description: "Paket lengkap imunisasi vaksin influenza kuadrivalen di gerai Apotek Kurnia terdekat. Termasuk konsultasi dokter, alat suntik steril, dan sertifikat vaksin digital.",
      imageUrl: "https://images.unsplash.com/photo-1632053002931-10c007137f61?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Populer",
      deliveryOptions: JSON.stringify(["1 Jam", "Reguler"]),
      totalSold: 45,
    },
    {
      name: "Betadine Antiseptic Solution 30ml",
      slug: "betadine-antiseptic-solution-30ml",
      brand: "Mundipharma",
      categorySlug: "obat-bebas",
      price: 26500,
      originalPrice: 29000,
      stock: 90,
      description: "Antiseptik luka luar untuk mencegah infeksi pada goresan, luka bakar ringan, luka gores, serta membersihkan area luka secara higienis.",
      imageUrl: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: null,
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 88,
    },
    {
      name: "Enervon-C Multivitamin 30 Tablet",
      slug: "enervon-c-multivitamin-30-tablet",
      brand: "Darya-Varia",
      categorySlug: "vitamin-suplemen",
      price: 38000,
      originalPrice: null,
      stock: 105,
      description: "Kombinasi vitamin C 500mg dan vitamin B kompleks untuk memulihkan kondisi tubuh setelah sakit, memelihara daya tahan tubuh, dan meningkatkan metabolisme.",
      imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Terlaris",
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 215, // Terlaris nomor 4!
    },
    {
      name: "Tensimeter Digital Omron HEM-7120",
      slug: "tensimeter-digital-omron-hem-7120",
      brand: "Omron",
      categorySlug: "alat-kesehatan",
      price: 645000,
      originalPrice: 720000,
      stock: 10,
      description: "Tensimeter lengan atas otomatis dengan sensor pendeteksi detak jantung tidak teratur dan indikator tekanan darah yang presisi dan mudah dibaca.",
      imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: "Rekomendasi",
      deliveryOptions: JSON.stringify(["1 Jam", "Reguler"]),
      totalSold: 32,
    },
    {
      name: "Durex Condom Fetherlite 3s",
      slug: "durex-condom-fetherlite-3s",
      brand: "Reckitt",
      categorySlug: "kontrasepsi",
      price: 22500,
      originalPrice: 27000,
      stock: 65,
      description: "Kondom ekstra tipis untuk sensasi lebih alami dan perlindungan maksimal yang telah teruji secara dermatologis dan elektronis.",
      imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=600&auto=format&fit=crop&q=80",
      requiresPrescription: false,
      badge: null,
      deliveryOptions: JSON.stringify(["24 Menit", "Reguler"]),
      totalSold: 50,
    },
  ];

  for (const item of productsData) {
    const { categorySlug, ...rest } = item;
    const categoryId = createdCategories[categorySlug];
    if (!categoryId) continue;

    await prisma.product.create({
      data: {
        ...rest,
        categoryId,
      },
    });
  }

  console.log(`📦 ${productsData.length} Produk berhasil dibuat dengan data penjualan awal (totalSold)!`);
  console.log("✨ Seeding selesai!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
