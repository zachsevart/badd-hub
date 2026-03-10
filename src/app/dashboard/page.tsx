import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) {
    // Brother record not yet created — might happen if callback failed
    redirect("/login?error=profile");
  }

  // Redirect to role-specific dashboard
  switch (brother.role) {
    case "ADMIN":
      redirect("/dashboard/admin");
    case "DRIVER":
      redirect("/dashboard/driver");
    default:
      redirect("/dashboard/rider");
  }
}
