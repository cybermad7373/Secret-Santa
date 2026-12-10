import { spawnSync } from "node:child_process";

const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] No DIRECT_URL/DATABASE_URL set; skipping prisma migrate deploy.");
  process.exit(0);
}

console.log("[migrate] Applying pending migrations (prisma migrate deploy)...");
const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (result.status !== 0) {
  console.error("[migrate] prisma migrate deploy failed.");
  process.exit(result.status ?? 1);
}
