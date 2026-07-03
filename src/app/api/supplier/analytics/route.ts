import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supplierId = request.nextUrl.searchParams.get('supplierId');
    if (!supplierId) {
      return NextResponse.json({ error: 'supplierId required' }, { status: 400 });
    }

    const [waClicks, phoneClicks, websiteClicks, productViews, recentClicks, products] = await Promise.all([
      db.analytic.count({ where: { supplierId, clickType: 'wa' } }),
      db.analytic.count({ where: { supplierId, clickType: 'phone' } }),
      db.analytic.count({ where: { supplierId, clickType: 'website' } }),
      db.product.aggregate({ where: { supplierId, isActive: true }, _sum: { views: true } }),
      db.analytic.findMany({
        where: { supplierId },
        include: { product: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      db.product.count({ where: { supplierId, isActive: true } }),
    ]);

    return NextResponse.json({
      stats: {
        waClicks,
        phoneClicks,
        websiteClicks,
        totalProductViews: productViews._sum.views || 0,
        totalProducts: products,
      },
      recentClicks: recentClicks.map((c) => ({
        id: c.id,
        clickType: c.clickType,
        productName: c.product?.name || 'N/A',
        createdAt: c.createdAt,
      })),
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 });
  }
}