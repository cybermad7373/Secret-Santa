import { prisma } from "@/server/db/client";
import { log } from "@/server/log";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", db: "ok" });
  } catch (err) {
    log.error({ err: { name: (err as Error).name } }, "health check: db unreachable");
    return Response.json({ status: "degraded", db: "unreachable" }, { status: 503 });
  }
}
