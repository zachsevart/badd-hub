import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) redirect("/login?error=profile");
  if (brother.role !== "ADMIN") redirect("/dashboard");

  return <AdminDashboardClient />;
}
