import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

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
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "orderId diperlukan" },
        { status: 400 }
      );
    }

    // Verify order ownership
    const order = await prisma.order.findUnique({
      where: { id: parseInt(orderId, 10) },
      include: {
        orderItems: true,
        payment: true,
      },
    });

    if (!order || order.userId !== auth.userId) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (order.status === "PAID") {
      return NextResponse.json({
        success: true,
        message: "Pesanan ini sudah dibayar sebelumnya",
        data: order,
      });
    }

    // Process payment in a transaction:
    // 1. Mark payment as COMPLETED
    // 2. Mark order as PAID
    // 3. For each product, increment totalSold & decrement stock (Obat Terlaris auto-boost!)
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update payment
      if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: {
            status: "COMPLETED",
            paidAt: new Date(),
          },
        });
      }

      // 2. Update order status
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
        },
        include: {
          orderItems: {
            include: { product: true },
          },
          payment: true,
        },
      });

      // 3. Increment totalSold & decrease stock for each product
      for (const item of order.orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            totalSold: { increment: item.quantity },
            stock: { decrement: item.quantity },
          },
        });
      }

      return updatedOrder;
    });

    return NextResponse.json({
      success: true,
      message: "Pembayaran berhasil dikonfirmasi! Data obat terlaris telah diperbarui.",
      data: result,
    });
  } catch (error) {
    console.error("POST /api/payments error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memproses pembayaran" },
      { status: 500 }
    );
  }
}
