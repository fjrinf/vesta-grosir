import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, rejectionReason } = body;

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Action harus 'approve' atau 'reject'" },
        { status: 400 }
      );
    }

    const ad = await db.highlightAd.findUnique({
      where: { id },
    });

    if (!ad) {
      return NextResponse.json(
        { error: "Iklan sorot tidak ditemukan" },
        { status: 404 }
      );
    }

    if (action === "approve") {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // +24 hours

      const updated = await db.highlightAd.update({
        where: { id },
        data: {
          status: "active",
          approvedAt: now,
          expiresAt,
          rejectedAt: null,
          rejectionReason: null,
        },
        include: {
          supplier: {
            select: {
              id: true,
              companyName: true,
              city: true,
              isVerified: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              unit: true,
              imageUrl: true,
              isActive: true,
            },
          },
        },
      });

      return NextResponse.json({ ad: updated });
    }

    if (action === "reject") {
      if (!rejectionReason || rejectionReason.trim().length === 0) {
        return NextResponse.json(
          { error: "Alasan penolakan wajib diisi" },
          { status: 400 }
        );
      }

      const updated = await db.highlightAd.update({
        where: { id },
        data: {
          status: "rejected",
          rejectedAt: new Date(),
          rejectionReason: rejectionReason.trim(),
          approvedAt: null,
          expiresAt: null,
        },
        include: {
          supplier: {
            select: {
              id: true,
              companyName: true,
              city: true,
              isVerified: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              unit: true,
              imageUrl: true,
              isActive: true,
            },
          },
        },
      });

      return NextResponse.json({ ad: updated });
    }

    return NextResponse.json({ error: "Action tidak valid" }, { status: 400 });
  } catch (error) {
    console.error("Admin update highlight ad error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui iklan sorot" },
      { status: 500 }
    );
  }
}