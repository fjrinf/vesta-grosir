import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// PUT /api/supplier/products/[id] — partial update
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json({ error: 'Header X-Supplier-Id diperlukan' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the product belongs to this supplier
    const existing = await db.product.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }
    if (existing.supplierId !== supplierId) {
      return NextResponse.json({ error: 'Anda tidak memiliki akses ke produk ini' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, categoryId, price, unit, moq, isHalal, isBpom, city, whatsapp, phone, website, imageUrl } = body;

    // Build update data — only include fields that are provided
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = String(name).trim();
    if (description !== undefined) updateData.description = description ? String(description).trim() : null;
    if (categoryId !== undefined) {
      // Verify category exists
      const category = await db.category.findUnique({ where: { id: categoryId, isActive: true } });
      if (!category) {
        return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 400 });
      }
      updateData.categoryId = categoryId;
    }
    if (price !== undefined) updateData.price = price != null ? Number(price) : null;
    if (unit !== undefined) updateData.unit = unit ? String(unit).trim() : null;
    if (moq !== undefined) updateData.moq = moq != null ? Number(moq) : null;
    if (isHalal !== undefined) updateData.isHalal = Boolean(isHalal);
    if (isBpom !== undefined) updateData.isBpom = Boolean(isBpom);
    if (city !== undefined) updateData.city = city ? String(city).trim() : null;
    if (whatsapp !== undefined) updateData.whatsapp = whatsapp ? String(whatsapp).trim() : null;
    if (phone !== undefined) updateData.phone = phone ? String(phone).trim() : null;
    if (website !== undefined) updateData.website = website ? String(website).trim() : null;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl ? String(imageUrl).trim() : null;

    // Regenerate slug if name changed
    if (name !== undefined && name.trim() !== existing.name) {
      const baseSlug = String(name)
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      const uniqueSuffix = Math.random().toString(36).substring(2, 6);
      updateData.slug = `${baseSlug}-${uniqueSuffix}`;
    }

    const product = await db.product.update({
      where: { id },
      data: updateData,
      include: {
        category: { select: { name: true } },
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ error: 'Gagal mengupdate produk' }, { status: 500 });
  }
}

// DELETE /api/supplier/products/[id] — soft delete
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supplierId = request.headers.get('X-Supplier-Id');
    if (!supplierId) {
      return NextResponse.json({ error: 'Header X-Supplier-Id diperlukan' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the product belongs to this supplier
    const existing = await db.product.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }
    if (existing.supplierId !== supplierId) {
      return NextResponse.json({ error: 'Anda tidak memiliki akses ke produk ini' }, { status: 403 });
    }

    // Soft delete
    await db.product.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true, message: 'Produk berhasil dihapus' });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Gagal menghapus produk' }, { status: 500 });
  }
}