import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, supplierId, clickType } = body;

    if (!supplierId || !clickType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Track the click
    await db.analytic.create({
      data: {
        productId: productId || null,
        supplierId,
        clickType,
      },
    });

    // Increment product views for product_view type
    if (clickType === 'product_view' && productId) {
      await db.product.update({
        where: { id: productId },
        data: { views: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking analytics:', error);
    return NextResponse.json({ error: 'Failed to track' }, { status: 500 });
  }
}