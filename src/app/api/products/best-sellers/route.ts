import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 8;

    // Fetch products ordered by totalSold DESC
    const bestSellers = await prisma.product.findMany({
      orderBy: {
        totalSold: "desc",
      },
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
      data: bestSellers,
    });
  } catch (error) {
    console.error("GET /api/products/best-sellers error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data produk terlaris" },
      { status: 500 }
    );
  }
}
