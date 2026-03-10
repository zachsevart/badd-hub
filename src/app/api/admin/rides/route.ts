import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;
  if (brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const rides = await prisma.ride.findMany({
    where: {
      status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS"] },
    },
    orderBy: { requestedAt: "asc" },
    include: {
      rider: { select: { name: true, phone: true } },
      driverSession: {
        include: { driver: { select: { name: true } } },
      },
    },
  });

  return NextResponse.json({ rides });
}
