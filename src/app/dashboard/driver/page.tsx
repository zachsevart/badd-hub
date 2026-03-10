import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DriverDashboardClient } from "@/components/driver/driver-dashboard-client";

export default async function DriverDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) redirect("/login?error=profile");
  if (brother.role !== "DRIVER" && brother.role !== "ADMIN") redirect("/dashboard");

  return <DriverDashboardClient />;
}
