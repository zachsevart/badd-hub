import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  if (tokenHash && type) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "signup" | "email",
    });

    if (!error && data.user) {
      try {
        const existing = await prisma.brother.findUnique({
          where: { authId: data.user.id },
        });

        if (!existing) {
          const metadata = data.user.user_metadata;
          await prisma.brother.create({
            data: {
              authId: data.user.id,
              name: metadata.name || "Unknown",
              phone: metadata.phone || "",
            },
          });
        }
      } catch (err) {
        console.error("Failed to create brother record:", err);
        return NextResponse.redirect(`${origin}/login?error=profile`);
      }

      return NextResponse.redirect(`${origin}/dashboard`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
