import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyAdmin } from "@/lib/auth";
import { Prisma } from "@prisma/client";

// Helper to generate a URL-friendly slug
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * GET /api/admin/products
 * Fetch products list with filtering, search, and catalog statistics
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");
    const stockStatus = searchParams.get("stockStatus"); // 'all', 'low', 'out', 'normal'
    const sort = searchParams.get("sort") || "newest";

    const where: Prisma.ProductWhereInput = {};

    if (search.trim()) {
      where.OR = [
        { name: { contains: search.trim() } },
        { brand: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    if (categoryId && categoryId !== "all") {
      where.categoryId = parseInt(categoryId, 10);
    }

    if (stockStatus === "out") {
      where.stock = 0;
    } else if (stockStatus === "low") {
      where.stock = { gt: 0, lte: 10 };
    } else if (stockStatus === "normal") {
      where.stock = { gt: 10 };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "oldest") orderBy = { createdAt: "asc" };
    else if (sort === "price-asc") orderBy = { price: "asc" };
    else if (sort === "price-desc") orderBy = { price: "desc" };
    else if (sort === "stock-asc") orderBy = { stock: "asc" };
    else if (sort === "stock-desc") orderBy = { stock: "desc" };
    else if (sort === "name-asc") orderBy = { name: "asc" };

    const [products, totalProducts, lowStockCount, outOfStockCount, prescriptionCount, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              colorClass: true,
              textColorClass: true,
            },
          },
        },
      }),
      prisma.product.count(),
      prisma.product.count({ where: { stock: { gt: 0, lte: 10 } } }),
      prisma.product.count({ where: { stock: 0 } }),
      prisma.product.count({ where: { requiresPrescription: true } }),
      prisma.category.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
        },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: products,
      stats: {
        totalProducts,
        lowStockCount,
        outOfStockCount,
        prescriptionCount,
        categoriesCount: categories.length,
      },
      categories,
    });
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data produk admin" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/products
 * Create a new product (Admin only)
 */
export async function POST(request: Request) {
  try {
    const authCheck = verifyAdmin(request);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, message: authCheck.error },
        { status: authCheck.status || 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      brand,
      categoryId,
      price,
      originalPrice,
      stock,
      description,
      imageUrl,
      requiresPrescription,
      badge,
      deliveryOptions,
    } = body;

    // Field validations
    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Nama obat wajib diisi." },
        { status: 400 }
      );
    }

    if (!brand || !brand.trim()) {
      return NextResponse.json(
        { success: false, message: "Merek / pabrikan obat wajib diisi." },
        { status: 400 }
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        { success: false, message: "Kategori obat wajib dipilih." },
        { status: 400 }
      );
    }

    const parsedPrice = parseInt(String(price), 10);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return NextResponse.json(
        { success: false, message: "Harga obat harus berupa angka valid (>= 0)." },
        { status: 400 }
      );
    }

    const parsedStock = parseInt(String(stock), 10);
    if (isNaN(parsedStock) || parsedStock < 0) {
      return NextResponse.json(
        { success: false, message: "Stok obat harus berupa angka valid (>= 0)." },
        { status: 400 }
      );
    }

    if (!description || !description.trim()) {
      return NextResponse.json(
        { success: false, message: "Deskripsi obat wajib diisi." },
        { status: 400 }
      );
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: parseInt(String(categoryId), 10) },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Kategori yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }

    // Generate unique slug
    let baseSlug = generateSlug(name);
    if (!baseSlug) baseSlug = "produk-" + Date.now();
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      counter++;
      slug = `${baseSlug}-${counter}`;
    }

    // Process delivery options
    let deliveryStr = JSON.stringify(["24 Menit", "Reguler"]);
    if (Array.isArray(deliveryOptions) && deliveryOptions.length > 0) {
      deliveryStr = JSON.stringify(deliveryOptions);
    } else if (typeof deliveryOptions === "string" && deliveryOptions.trim()) {
      deliveryStr = deliveryOptions;
    }

    const newProduct = await prisma.product.create({
      data: {
        name: name.trim(),
        slug,
        brand: brand.trim(),
        categoryId: category.id,
        price: parsedPrice,
        originalPrice: originalPrice ? parseInt(String(originalPrice), 10) : null,
        stock: parsedStock,
        description: description.trim(),
        imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
        requiresPrescription: Boolean(requiresPrescription),
        badge: badge && badge.trim() ? badge.trim() : null,
        deliveryOptions: deliveryStr,
        totalSold: 0,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Produk berhasil ditambahkan ke katalog!",
        data: newProduct,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server saat menambahkan produk." },
      { status: 500 }
    );
  }
}
