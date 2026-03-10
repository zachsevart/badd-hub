import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";

config({ path: ".env.local" });

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create a default invite code
  const code = await prisma.inviteCode.upsert({
    where: { code: "AEPI-BADD-2026" },
    update: {},
    create: {
      code: "AEPI-BADD-2026",
      active: true,
    },
  });

  console.log("Invite code created:", code.code);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
