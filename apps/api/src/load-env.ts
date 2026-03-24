import { config } from "dotenv";
import { resolve } from "node:path";

/** Avant tout autre import applicatif (monorepo, cwd = `apps/api`). */
/** `override` : sinon une `DATABASE_URL` système (ex. :5432) écrase le fichier. */
config({ path: resolve(process.cwd(), "../../.env"), override: true });
config({ path: resolve(process.cwd(), ".env"), override: true });
