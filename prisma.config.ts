import "dotenv/config";
import { defineConfig } from "prisma/config";

// The CLI (migrate) uses the direct / session-mode connection.
// The app uses DATABASE_URL (transaction pooler) through the pg adapter.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
