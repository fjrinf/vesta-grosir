import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, supplierId, buyerName, buyerPhone, buyerEmail, message } = body;

    if (!productId || !supplierId || !message) {
      return NextResponse.json(
        { error: 'productId, supplierId, dan message wajib diisi' },
        { status: 400 }
      );
    }

    if (!message.trim()) {
      return NextResponse.json(
        { error: 'Pesan tidak boleh kosong' },
        { status: 400 }
      );
    }

    // Verify product exists and is active
    const product = await db.product.findFirst({
      where: { id: productId, isActive: true },
      select: { id: true, name: true, supplierId: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Produk tidak ditemukan atau tidak aktif' },
        { status: 404 }
      );
    }

    // Verify the product belongs to the given supplier
    if (product.supplierId !== supplierId) {
      return NextResponse.json(
        { error: 'Produk tidak sesuai dengan supplier' },
        { status: 400 }
      );
    }

    const inquiry = await db.inquiry.create({
      data: {
        productId,
        supplierId,
        buyerName: buyerName || null,
        buyerPhone: buyerPhone || null,
        buyerEmail: buyerEmail || null,
        message: message.trim(),
        isRead: false,
      },
      include: {
        product: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(
      {
        inquiry: {
          id: inquiry.id,
          productId: inquiry.productId,
          supplierId: inquiry.supplierId,
          buyerName: inquiry.buyerName,
          buyerPhone: inquiry.buyerPhone,
          buyerEmail: inquiry.buyerEmail,
          message: inquiry.message,
          isRead: inquiry.isRead,
          createdAt: inquiry.createdAt,
          productName: inquiry.product.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create inquiry error:', error);
    return NextResponse.json(
      { error: 'Gagal mengirim pertanyaan' },
      { status: 500 }
    );
  }
}