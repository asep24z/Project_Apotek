import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || searchParams.get("q") || "";
    const categorySlug = searchParams.get("category");
    const sort = searchParams.get("sort") || "terbaru";
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 50;

    const where: Prisma.ProductWhereInput = {};

    // Search filter
    if (search.trim()) {
      where.OR = [
        { name: { contains: search.trim() } },
        { brand: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    // Category filter by slug
    if (categorySlug && categorySlug !== "all") {
      where.category = {
        slug: categorySlug,
      };
    }

    // Sorting logic
    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "terlaris") {
      orderBy = { totalSold: "desc" };
    } else if (sort === "termurah") {
      orderBy = { price: "asc" };
    } else if (sort === "termahal") {
      orderBy = { price: "desc" };
    } else if (sort === "nama-asc") {
      orderBy = { name: "asc" };
    }

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}
