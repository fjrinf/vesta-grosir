import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supplierId = request.nextUrl.searchParams.get('supplierId');
    if (!supplierId) {
      return NextResponse.json({ error: 'supplierId required' }, { status: 400 });
    }
    const user = await db.user.findUnique({
      where: { id: supplierId },
      select: { id: true, email: true, name: true, companyName: true, phone: true, city: true, address: true, website: true, isVerified: true, role: true, imageLogoUrl: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    }
    const productCount = await db.product.count({ where: { supplierId, isActive: true } });
    return NextResponse.json({ ...user, productCount });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 });
  }
}