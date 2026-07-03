import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json(
        { error: 'Header X-Supplier-Id diperlukan' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Verify inquiry exists and belongs to this supplier
    const existing = await db.inquiry.findUnique({
      where: { id },
      select: { supplierId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Pertanyaan tidak ditemukan' },
        { status: 404 }
      );
    }

    if (existing.supplierId !== supplierId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke pertanyaan ini' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { isRead, reply } = body;

    const updateData: Record<string, unknown> = {};
    if (typeof isRead === 'boolean') {
      updateData.isRead = isRead;
    }
    if (reply !== undefined) {
      updateData.reply = reply;
      updateData.repliedAt = new Date();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada field yang diperbarui' },
        { status: 400 }
      );
    }

    const updated = await db.inquiry.update({
      where: { id },
      data: updateData,
      include: {
        product: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json({
      inquiry: {
        id: updated.id,
        productId: updated.productId,
        supplierId: updated.supplierId,
        buyerName: updated.buyerName,
        buyerPhone: updated.buyerPhone,
        buyerEmail: updated.buyerEmail,
        message: updated.message,
        isRead: updated.isRead,
        reply: updated.reply,
        repliedAt: updated.repliedAt,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
        productName: updated.product.name,
      },
    });
  } catch (error) {
    console.error('Update inquiry error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui pertanyaan' },
      { status: 500 }
    );
  }
}