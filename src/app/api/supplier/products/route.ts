import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json({ error: 'Header X-Supplier-Id diperlukan' }, { status: 401 });
    }

    // Verify supplier exists
    const supplier = await db.user.findUnique({
      where: { id: supplierId, role: 'supplier' },
    });
    if (!supplier) {
      return NextResponse.json({ error: 'Supplier tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const { name, description, categoryId, price, unit, moq, isHalal, isBpom, city, whatsapp, phone, website, imageUrl } = body;

    // Validate required fields
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nama produk wajib diisi' }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: 'Kategori wajib dipilih' }, { status: 400 });
    }
    if (!whatsapp || !whatsapp.trim() || !whatsapp.startsWith('08')) {
      return NextResponse.json({ error: 'Nomor WhatsApp wajib diisi dan diawali 08' }, { status: 400 });
    }

    // Verify category exists
    const category = await db.category.findUnique({
      where: { id: categoryId, isActive: true },
    });
    if (!category) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 400 });
    }

    // Generate slug from name
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    // Make slug unique by appending a short random suffix
    const uniqueSuffix = Math.random().toString(36).substring(2, 6);
    const slug = `${baseSlug}-${uniqueSuffix}`;

    const product = await db.product.create({
      data: {
        supplierId,
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        categoryId,
        price: price != null ? Number(price) : null,
        unit: unit?.trim() || null,
        moq: moq != null ? Number(moq) : null,
        isHalal: Boolean(isHalal),
        isBpom: Boolean(isBpom),
        city: city?.trim() || null,
        whatsapp: whatsapp.trim(),
        phone: phone?.trim() || null,
        website: website?.trim() || null,
        imageUrl: imageUrl?.trim() || null,
      },
      include: {
        category: { select: { name: true } },
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Gagal membuat produk' }, { status: 500 });
  }
}