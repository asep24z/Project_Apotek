import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

// GET user's cart items
export async function GET(request: Request) {
  try {
    const auth = getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const items = await prisma.cartItem.findMany({
      where: { userId: auth.userId },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil keranjang belanja" },
      { status: 500 }
    );
  }
}

// POST add item to cart or increment quantity
export async function POST(request: Request) {
  try {
    const auth = getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, quantity = 1 } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, message: "productId wajib disertakan" },
        { status: 400 }
      );
    }

    // Check if product exists and has enough stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    // Upsert into cart_items
    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: auth.userId,
          productId: productId,
        },
      },
    });

    let cartItem;
    if (existing) {
      cartItem = await prisma.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: existing.quantity + quantity,
        },
        include: { product: true },
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          userId: auth.userId,
          productId: productId,
          quantity: quantity,
        },
        include: { product: true },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Produk berhasil ditambahkan ke keranjang",
      data: cartItem,
    });
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambahkan produk ke keranjang" },
      { status: 500 }
    );
  }
}
