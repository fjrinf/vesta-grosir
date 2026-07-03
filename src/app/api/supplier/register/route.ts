import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyName, contactName, email, whatsapp, phone, city, address, description, website, categories } = body;

    // Validate required fields
    const errors: Record<string, string> = {};

    if (!companyName?.trim()) {
      errors.companyName = 'Nama perusahaan wajib diisi';
    }
    if (!contactName?.trim()) {
      errors.contactName = 'Nama PIC wajib diisi';
    }
    if (!email?.trim()) {
      errors.email = 'Email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Format email tidak valid';
    }
    if (!whatsapp?.trim()) {
      errors.whatsapp = 'Nomor WhatsApp wajib diisi';
    } else if (!whatsapp.startsWith('08')) {
      errors.whatsapp = 'Nomor harus diawali dengan 08';
    }
    if (!city) {
      errors.city = 'Kota wajib dipilih';
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Validasi gagal', errors }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar', errors: { email: 'Email sudah terdaftar. Gunakan email lain atau masuk.' } },
        { status: 409 }
      );
    }

    // Create user with role supplier
    const user = await db.user.create({
      data: {
        email: email.trim().toLowerCase(),
        name: contactName.trim(),
        companyName: companyName.trim(),
        phone: phone?.trim() || null,
        city: city.trim(),
        address: address?.trim() || null,
        website: website?.trim() || null,
        whatsapp: whatsapp.trim(),
        role: 'supplier',
        isVerified: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Pendaftaran berhasil! Tim kami akan menghubungi Anda dalam 1x24 jam.',
        user: { id: user.id, email: user.email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Supplier register error:', error);
    return NextResponse.json({ error: 'Gagal mendaftar. Silakan coba lagi.' }, { status: 500 });
  }
}