import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supplierId = request.nextUrl.searchParams.get('supplierId');
    if (!supplierId) {
      return NextResponse.json({ error: 'supplierId required' }, { status: 400 });
    }
    const ads = await db.highlightAd.findMany({
      where: { supplierId },
      include: {
        product: { select: { name: true, slug: true, imageUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ ads });
  } catch (error) {
    console.error('Fetch highlight ads error:', error);
    return NextResponse.json({ ads: [] }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supplierId, productId } = await request.json();
    if (!supplierId || !productId) {
      return NextResponse.json({ error: 'supplierId and productId required' }, { status: 400 });
    }

    // Check max 5 active/pending
    const activeCount = await db.highlightAd.count({
      where: { supplierId, status: { in: ['active', 'pending'] } },
    });
    if (activeCount >= 5) {
      return NextResponse.json({ error: 'Maksimal 5 iklan sorot aktif/menunggu' }, { status: 400 });
    }

    // Check duplicate
    const existing = await db.highlightAd.findFirst({ where: { productId, status: { in: ['active', 'pending'] } } });
    if (existing) {
      return NextResponse.json({ error: 'Produk ini sudah terdaftar dalam iklan sorot' }, { status: 400 });
    }

    const ad = await db.highlightAd.create({
      data: {
        supplierId,
        productId,
        status: 'pending',
        paymentProofUrl: '/placeholder-proof.jpg',
      },
    });

    return NextResponse.json({ ad, message: 'Iklan sorot berhasil diajukan' });
  } catch (error) {
    console.error('Create highlight ad error:', error);
    return NextResponse.json({ error: 'Gagal mengajukan iklan' }, { status: 500 });
  }
}