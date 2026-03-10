import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;
  if (brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const codes = await prisma.inviteCode.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ codes });
}

export async function POST(request: Request) {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;
  if (brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { code } = await request.json();

  if (!code || typeof code !== "string" || code.trim().length < 3) {
    return NextResponse.json(
      { error: "Code must be at least 3 characters" },
      { status: 400 }
    );
  }

  const existing = await prisma.inviteCode.findUnique({
    where: { code: code.trim().toUpperCase() },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Code already exists" },
      { status: 409 }
    );
  }

  const inviteCode = await prisma.inviteCode.create({
    data: { code: code.trim().toUpperCase() },
  });

  return NextResponse.json({ inviteCode });
}
