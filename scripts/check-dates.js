// Fails when a service has not been checked by a person for too long.
import { daysOld, SERVICES, STALE_DAYS } from "../data/free-data.js";
import { TEST } from "../data/coding-models.js";
const old = [...SERVICES, { id: "coding models", checked: TEST.checked }].filter((s) => daysOld(s.checked) > STALE_DAYS);
for (const s of old) console.error(`${s.id}: last checked ${s.checked}. Open its sources, correct the facts, then update the date.`);
if (!old.length) console.log(`All ${SERVICES.length} services and the coding models were checked in the last ${STALE_DAYS} days.`);
process.exitCode = old.length ? 1 : 0;
