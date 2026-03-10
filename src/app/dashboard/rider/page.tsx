import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { RiderDashboardClient } from "@/components/rider/rider-dashboard-client";

export default async function RiderDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const brother = await prisma.brother.findUnique({
    where: { authId: user.id },
  });

  if (!brother) redirect("/login?error=profile");

  return <RiderDashboardClient brotherId={brother.id} />;
}
