import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;
  if (brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const activeSessions = await prisma.driverSession.findMany({
    where: { active: true },
    include: {
      driver: { select: { name: true, phone: true } },
      rides: {
        where: { status: { in: ["ACCEPTED", "IN_PROGRESS"] } },
        select: { id: true, status: true },
      },
    },
  });

  return NextResponse.json({ sessions: activeSessions });
}
