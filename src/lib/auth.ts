import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import type { Brother } from "@/generated/prisma";

type AuthResult =
  | { brother: Brother; error: null }
  | { brother: null; error: NextResponse };

export async function getAuthenticatedBrother(): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      brother: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) {
    return {
      brother: null,
      error: NextResponse.json({ error: "Profile not found" }, { status: 404 }),
    };
  }

  return { brother, error: null };
}
