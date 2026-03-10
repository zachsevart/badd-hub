import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pickupLocation, dropoffLocation } = await request.json();

  if (!pickupLocation || !dropoffLocation) {
    return NextResponse.json(
      { error: "Pickup and drop-off locations are required" },
      { status: 400 }
    );
  }

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  // Check for existing active ride
  const existingRide = await prisma.ride.findFirst({
    where: {
      riderId: brother.id,
      status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS"] },
    },
  });

  if (existingRide) {
    return NextResponse.json(
      { error: "You already have an active ride" },
      { status: 409 }
    );
  }

  // Count rides ahead in queue
  const ridesAhead = await prisma.ride.count({
    where: { status: "REQUESTED" },
  });

  const queuePosition = ridesAhead + 1;
  const estimatedWaitMinutes = queuePosition * 8; // ~8 min per ride estimate

  const ride = await prisma.ride.create({
    data: {
      riderId: brother.id,
      pickupLocation,
      dropoffLocation,
      queuePosition,
    },
  });

  return NextResponse.json({
    id: ride.id,
    queuePosition,
    estimatedWaitMinutes,
  });
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const activeRide = await prisma.ride.findFirst({
    where: {
      riderId: brother.id,
      status: { in: ["REQUESTED", "ACCEPTED", "IN_PROGRESS"] },
    },
    include: {
      driverSession: {
        include: { driver: { select: { name: true } } },
      },
    },
  });

  if (!activeRide) {
    return NextResponse.json({ ride: null });
  }

  // Recalculate queue position for REQUESTED rides
  let queuePosition = activeRide.queuePosition;
  if (activeRide.status === "REQUESTED") {
    queuePosition = await prisma.ride.count({
      where: {
        status: "REQUESTED",
        requestedAt: { lte: activeRide.requestedAt },
      },
    });
  }

  const estimatedWaitMinutes = (queuePosition ?? 1) * 8;

  return NextResponse.json({
    ride: {
      id: activeRide.id,
      status: activeRide.status,
      pickupLocation: activeRide.pickupLocation,
      dropoffLocation: activeRide.dropoffLocation,
      queuePosition,
      estimatedWaitMinutes,
      driverName: activeRide.driverSession?.driver?.name ?? null,
    },
  });
}
