import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;

  const session = await prisma.driverSession.findFirst({
    where: { driverId: brother.id, active: true },
  });

  if (!session) {
    return NextResponse.json({ error: "Not online" }, { status: 400 });
  }

  const ride = await prisma.ride.findUnique({ where: { id } });

  if (!ride || ride.status !== "REQUESTED") {
    return NextResponse.json(
      { error: "Ride not available" },
      { status: 400 }
    );
  }

  const updated = await prisma.ride.update({
    where: { id },
    data: {
      status: "ACCEPTED",
      driverSessionId: session.id,
      acceptedAt: new Date(),
    },
  });

  return NextResponse.json({ ride: updated });
}
