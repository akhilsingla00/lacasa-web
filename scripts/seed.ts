/**
 * Loads the starting catalog into the database: `npm run seed`.
 * Optional: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD create the first admin (otherwise create it at /admin).
 */
import { getPayload } from "payload";
import config from "@payload-config";
import { runSeed } from "../lib/seed/run";

const payload = await getPayload({ config });
await runSeed(payload);
process.exit(0);
