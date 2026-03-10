import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET — get the driver's current ride (ACCEPTED/IN_PROGRESS) or next in queue
export async function GET() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;

  if (brother.role !== "DRIVER" && brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Not a driver" }, { status: 403 });
  }

  const session = await prisma.driverSession.findFirst({
    where: { driverId: brother.id, active: true },
  });

  if (!session) {
    return NextResponse.json({ error: "Not online" }, { status: 400 });
  }

  // Check for a ride already assigned to this session
  const currentRide = await prisma.ride.findFirst({
    where: {
      driverSessionId: session.id,
      status: { in: ["ACCEPTED", "IN_PROGRESS"] },
    },
    include: { rider: { select: { name: true, phone: true } } },
  });

  if (currentRide) {
    return NextResponse.json({ ride: currentRide, queueCount: 0 });
  }

  // Get the next ride in queue (oldest REQUESTED)
  const nextRide = await prisma.ride.findFirst({
    where: { status: "REQUESTED" },
    orderBy: { requestedAt: "asc" },
    include: { rider: { select: { name: true, phone: true } } },
  });

  const queueCount = await prisma.ride.count({
    where: { status: "REQUESTED" },
  });

  return NextResponse.json({ ride: nextRide, queueCount });
}
