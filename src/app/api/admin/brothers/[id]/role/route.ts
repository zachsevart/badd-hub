import { getAuthenticatedBrother } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { brother, error } = await getAuthenticatedBrother();
  if (error) return error;
  if (brother.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { role } = await request.json();

  if (!["RIDER", "DRIVER", "ADMIN"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  // Prevent removing your own admin role
  if (id === brother.id && role !== "ADMIN") {
    return NextResponse.json(
      { error: "Cannot remove your own admin role" },
      { status: 400 }
    );
  }

  const updated = await prisma.brother.update({
    where: { id },
    data: { role },
  });

  return NextResponse.json({ brother: updated });
}
