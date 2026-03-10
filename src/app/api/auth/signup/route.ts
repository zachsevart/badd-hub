import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { inviteCode, name, phone } = await request.json();

  if (!inviteCode || !name || !phone) {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }

  // Validate invite code
  const code = await prisma.inviteCode.findUnique({
    where: { code: inviteCode, active: true },
  });

  if (!code) {
    return NextResponse.json(
      { error: "Invalid or expired invite code" },
      { status: 403 }
    );
  }

  return NextResponse.json({ valid: true });
}
