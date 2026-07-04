import { NextRequest, NextResponse } from "next/server";

// In-memory set for MVP duplicate detection (resets on server restart)
const subscribedEmails = new Set<string>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string" || !emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Format email tidak valid." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for duplicate
    if (subscribedEmails.has(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: "Email ini sudah terdaftar." },
        { status: 409 }
      );
    }

    // MVP: just log and store in memory
    subscribedEmails.add(normalizedEmail);
    console.log(`[Newsletter] New subscription: ${normalizedEmail} (${subscribedEmails.size} total)`);

    return NextResponse.json({
      success: true,
      message: "Berhasil berlangganan newsletter!",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}