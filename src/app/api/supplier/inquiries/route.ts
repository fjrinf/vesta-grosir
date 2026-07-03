import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json(
        { error: 'Header X-Supplier-Id diperlukan' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const unreadOnly = searchParams.get('unread') === 'true';

    const where: Record<string, unknown> = { supplierId };
    if (unreadOnly) {
      where.isRead = false;
    }

    const inquiries = await db.inquiry.findMany({
      where,
      include: {
        product: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      inquiries: inquiries.map((inq) => ({
        id: inq.id,
        productId: inq.productId,
        supplierId: inq.supplierId,
        buyerName: inq.buyerName,
        buyerPhone: inq.buyerPhone,
        buyerEmail: inq.buyerEmail,
        message: inq.message,
        isRead: inq.isRead,
        reply: inq.reply,
        repliedAt: inq.repliedAt,
        createdAt: inq.createdAt,
        updatedAt: inq.updatedAt,
        productName: inq.product.name,
      })),
    });
  } catch (error) {
    console.error('Fetch supplier inquiries error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data pertanyaan' },
      { status: 500 }
    );
  }
}