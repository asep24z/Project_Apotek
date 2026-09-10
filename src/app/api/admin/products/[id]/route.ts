import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyAdmin } from "@/lib/auth";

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
 * GET /api/admin/products/[id]
 * Get product details by ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);

    if (isNaN(productId)) {
      return NextResponse.json(
        { success: false, message: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("GET /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data produk." },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/products/[id]
 * Update product by ID (Admin only)
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authCheck = verifyAdmin(request);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, message: authCheck.error },
        { status: authCheck.status || 401 }
      );
    }

    const { id } = await params;
    const productId = parseInt(id, 10);

    if (isNaN(productId)) {
      return NextResponse.json(
        { success: false, message: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan." },
        { status: 404 }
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

    // Update slug if name changed significantly
    let slug = existingProduct.slug;
    if (name.trim().toLowerCase() !== existingProduct.name.toLowerCase()) {
      let baseSlug = generateSlug(name);
      if (!baseSlug) baseSlug = "produk-" + Date.now();
      slug = baseSlug;
      let counter = 1;
      while (
        await prisma.product.findFirst({
          where: { slug, id: { not: productId } },
        })
      ) {
        counter++;
        slug = `${baseSlug}-${counter}`;
      }
    }

    // Process delivery options
    let deliveryStr = existingProduct.deliveryOptions;
    if (Array.isArray(deliveryOptions) && deliveryOptions.length > 0) {
      deliveryStr = JSON.stringify(deliveryOptions);
    } else if (typeof deliveryOptions === "string" && deliveryOptions.trim()) {
      deliveryStr = deliveryOptions;
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        name: name.trim(),
        slug,
        brand: brand.trim(),
        categoryId: category.id,
        price: parsedPrice,
        originalPrice: originalPrice ? parseInt(String(originalPrice), 10) : null,
        stock: parsedStock,
        description: description.trim(),
        imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : existingProduct.imageUrl,
        requiresPrescription: Boolean(requiresPrescription),
        badge: badge !== undefined ? (badge ? badge.trim() : null) : existingProduct.badge,
        deliveryOptions: deliveryStr,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Data obat berhasil diperbarui!",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("PUT /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memperbarui produk." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/products/[id]
 * Delete product by ID (Admin only)
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authCheck = verifyAdmin(request);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, message: authCheck.error },
        { status: authCheck.status || 401 }
      );
    }

    const { id } = await params;
    const productId = parseInt(id, 10);

    if (isNaN(productId)) {
      return NextResponse.json(
        { success: false, message: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    // Check if there are order items with this product
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId },
    });

    if (orderItemsCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Produk "${existingProduct.name}" sudah memiliki riwayat ${orderItemsCount} pesanan penjualan sehingga tidak dapat dihapus permanen. Anda dapat mengubah stoknya menjadi 0 untuk menonaktifkan penjualan.`,
        },
        { status: 400 }
      );
    }

    // Clean up cart items for this product
    await prisma.cartItem.deleteMany({
      where: { productId },
    });

    // Delete product
    await prisma.product.delete({
      where: { id: productId },
    });

    return NextResponse.json({
      success: true,
      message: `Produk "${existingProduct.name}" berhasil dihapus dari katalog.`,
    });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat menghapus produk." },
      { status: 500 }
    );
  }
}
