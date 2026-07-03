import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }
    const user = await db.user.findFirst({
      where: { email, role: 'supplier' },
      select: { id: true, email: true, name: true, companyName: true, phone: true, city: true, website: true, isVerified: true, role: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'Supplier tidak ditemukan' }, { status: 404 });
    }
    return NextResponse.json({ user, token: user.id });
  } catch (error) {
    console.error('Supplier login error:', error);
    return NextResponse.json({ error: 'Login gagal' }, { status: 500 });
  }
}