import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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

  const ride = await prisma.ride.findUnique({ where: { id } });

  if (!ride || ride.riderId !== brother.id) {
    return NextResponse.json({ error: "Ride not found" }, { status: 404 });
  }

  if (ride.status !== "REQUESTED") {
    return NextResponse.json(
      { error: "Can only cancel rides that are still in the queue" },
      { status: 400 }
    );
  }

  await prisma.ride.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({ success: true });
}
