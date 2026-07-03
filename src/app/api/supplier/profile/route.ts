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
      select: { id: true, email: true, name: true, companyName: true, phone: true, whatsapp: true, city: true, address: true, website: true, isVerified: true, role: true, imageLogoUrl: true },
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

export async function PUT(request: NextRequest) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json({ error: 'Header X-Supplier-Id diperlukan' }, { status: 401 });
    }

    const body = await request.json();
    const { name, companyName, phone, whatsapp, city, address, website } = body;

    // Validate whatsapp format if provided
    if (whatsapp !== undefined && whatsapp !== null && whatsapp !== '' && !whatsapp.startsWith('08')) {
      return NextResponse.json({ error: 'Nomor WhatsApp harus diawali dengan 08' }, { status: 400 });
    }

    // Build update data with only provided fields
    const updateData: Record<string, string | null> = {};
    if (name !== undefined) updateData.name = name;
    if (companyName !== undefined) updateData.companyName = companyName;
    if (phone !== undefined) updateData.phone = phone;
    if (whatsapp !== undefined) updateData.whatsapp = whatsapp;
    if (city !== undefined) updateData.city = city;
    if (address !== undefined) updateData.address = address;
    if (website !== undefined) updateData.website = website;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'Tidak ada field yang diperbarui' }, { status: 400 });
    }

    const updatedUser = await db.user.update({
      where: { id: supplierId },
      data: updateData,
      select: { id: true, email: true, name: true, companyName: true, phone: true, whatsapp: true, city: true, address: true, website: true, isVerified: true, role: true, imageLogoUrl: true },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui profil' }, { status: 500 });
  }
}