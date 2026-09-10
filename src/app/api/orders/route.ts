import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

// GET user's orders
export async function GET(request: Request) {
  try {
    const auth = getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: auth.userId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil daftar pesanan" },
      { status: 500 }
    );
  }
}

// POST create order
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
    const {
      items, // Array of { productId, quantity, unitPrice }
      shippingMethod, // "GOSEND" | "JNE"
      shippingFee,
      shippingAddress,
      recipientName,
      recipientPhone,
      paymentMethod = "QRIS", // "QRIS" | "GOPAY" | "VA"
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Keranjang belanja kosong" },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum: number, item: { unitPrice: number; quantity: number }) =>
        sum + item.unitPrice * item.quantity,
      0
    );
    const grandTotal = subtotal + (shippingFee || 0);

    // Generate unique orderCode
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderCode = `ORD-${dateStr}-${randomCode}`;

    // Execute in transaction: create order, order items, payment record, and clear cart
    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderCode,
          userId: auth.userId,
          subtotal,
          shippingFee: shippingFee || 0,
          grandTotal,
          shippingMethod: shippingMethod || "GOSEND",
          shippingAddress: shippingAddress || "Alamat belum diatur",
          recipientName: recipientName || "Pelanggan",
          recipientPhone: recipientPhone || "-",
          orderItems: {
            create: items.map((item: { productId: number; quantity: number; unitPrice: number }) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.unitPrice * item.quantity,
            })),
          },
          payment: {
            create: {
              method: paymentMethod,
              amount: grandTotal,
              status: "PENDING",
            },
          },
        },
        include: {
          orderItems: {
            include: { product: true },
          },
          payment: true,
        },
      });

      // Clear user's cart
      await tx.cartItem.deleteMany({
        where: { userId: auth.userId },
      });

      return createdOrder;
    });

    return NextResponse.json({
      success: true,
      message: "Pesanan berhasil dibuat",
      data: order,
    });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membuat pesanan" },
      { status: 500 }
    );
  }
}
