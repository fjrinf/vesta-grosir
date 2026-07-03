import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await db.product.findFirst({
      where: {
        slug,
        isActive: true,
      },
      include: {
        category: {
          select: { name: true, slug: true },
        },
        supplier: {
          select: {
            id: true,
            companyName: true,
            city: true,
            phone: true,
            website: true,
            isVerified: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Track product view analytics
    await db.analytic.create({
      data: {
        productId: product.id,
        supplierId: product.supplierId,
        clickType: 'product_view',
      },
    });

    // Increment view count
    await db.product.update({
      where: { id: product.id },
      data: { views: { increment: 1 } },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}