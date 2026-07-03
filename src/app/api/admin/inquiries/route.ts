import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const adminId = request.headers.get('X-Admin-Id');
    if (!adminId) {
      return NextResponse.json(
        { error: 'Header X-Admin-Id diperlukan' },
        { status: 401 }
      );
    }

    // Verify admin exists
    const admin = await db.user.findUnique({
      where: { id: adminId },
      select: { role: true },
    });

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')));

    const [inquiries, total] = await Promise.all([
      db.inquiry.findMany({
        include: {
          supplier: {
            select: { id: true, name: true, companyName: true },
          },
          product: {
            select: { id: true, name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.inquiry.count(),
    ]);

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
        supplierName: inq.supplier.companyName || inq.supplier.name,
        productName: inq.product.name,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Admin fetch inquiries error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data pertanyaan' },
      { status: 500 }
    );
  }
}