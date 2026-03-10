import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET — check if driver has an active session
export async function GET() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;

  if (brother.role !== "DRIVER" && brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Not a driver" }, { status: 403 });
  }

  const session = await prisma.driverSession.findFirst({
    where: { driverId: brother.id, active: true },
  });

  return NextResponse.json({ session });
}

// POST — start a new session (go online)
export async function POST() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;

  if (brother.role !== "DRIVER" && brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Not a driver" }, { status: 403 });
  }

  // End any existing active session
  await prisma.driverSession.updateMany({
    where: { driverId: brother.id, active: true },
    data: { active: false, endedAt: new Date() },
  });

  const session = await prisma.driverSession.create({
    data: { driverId: brother.id },
  });

  return NextResponse.json({ session });
}

// DELETE — end session (go offline)
export async function DELETE() {
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;

  await prisma.driverSession.updateMany({
    where: { driverId: brother.id, active: true },
    data: { active: false, endedAt: new Date() },
  });

  return NextResponse.json({ success: true });
}
