import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const now = new Date();

    // Get active highlight ads that haven't expired
    const ads = await db.highlightAd.findMany({
      where: {
        status: 'active',
        expiresAt: { gte: now },
      },
      include: {
        product: {
          include: {
            supplier: {
              select: {
                companyName: true,
                city: true,
                isVerified: true,
              },
            },
          },
        },
      },
      orderBy: { approvedAt: 'desc' },
      take: 10,
    });

    const formatted = ads.map((ad) => ({
      id: ad.id,
      productName: ad.product.name,
      productDescription: ad.product.description,
      productImage: ad.product.imageUrl,
      supplierName: ad.product.supplier.companyName,
      supplierCity: ad.product.supplier.city,
      isVerified: ad.product.supplier.isVerified,
      isHalal: ad.product.isHalal,
      isBpom: ad.product.isBpom,
      price: ad.product.price,
      unit: ad.product.unit,
      moq: ad.product.moq,
      productSlug: ad.product.slug,
      whatsapp: ad.product.whatsapp,
    }));

    return NextResponse.json({ ads: formatted });
  } catch (error) {
    console.error('Error fetching highlight ads:', error);
    return NextResponse.json({ ads: [] }, { status: 500 });
  }
}