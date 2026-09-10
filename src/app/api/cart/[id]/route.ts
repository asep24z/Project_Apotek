import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

// PATCH update quantity
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const cartItemId = parseInt(id, 10);
    const body = await request.json();
    const { quantity } = body;

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { success: false, message: "Quantity minimal 1" },
        { status: 400 }
      );
    }

    // Verify ownership
    const existing = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!existing || existing.userId !== auth.userId) {
      return NextResponse.json(
        { success: false, message: "Item keranjang tidak ditemukan" },
        { status: 404 }
      );
    }

    const updated = await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
      include: { product: true },
    });

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("PATCH /api/cart/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui item keranjang" },
      { status: 500 }
    );
  }
}

// DELETE remove item
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const cartItemId = parseInt(id, 10);

    const existing = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!existing || existing.userId !== auth.userId) {
      return NextResponse.json(
        { success: false, message: "Item keranjang tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    return NextResponse.json({
      success: true,
      message: "Item berhasil dihapus dari keranjang",
    });
  } catch (error) {
    console.error("DELETE /api/cart/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menghapus item dari keranjang" },
      { status: 500 }
    );
  }
}
