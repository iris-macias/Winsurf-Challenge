import * as http from "http";

const UI_URL = process.env.UI_BASE_URL ?? "http://127.0.0.1:5000";
const MAX_RETRIES = parseInt(process.env.HEALTH_RETRIES ?? "30", 10);
const RETRY_DELAY_MS = parseInt(process.env.HEALTH_DELAY_MS ?? "2000", 10);

function check(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    http
      .get(url, (res) => resolve(res.statusCode !== undefined && res.statusCode < 500))
      .on("error", () => resolve(false));
  });
}

async function main() {
  console.log(`Waiting for app at ${UI_URL} (max ${MAX_RETRIES} retries)...`);

  for (let i = 1; i <= MAX_RETRIES; i++) {
    const ok = await check(UI_URL);
    if (ok) {
      console.log(`✓ App is ready (attempt ${i}/${MAX_RETRIES})`);
      process.exit(0);
    }
    console.log(`  Attempt ${i}/${MAX_RETRIES} — not ready, retrying in ${RETRY_DELAY_MS}ms...`);
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
  }

  console.error(`✗ App did not respond after ${MAX_RETRIES} retries. Aborting.`);
  process.exit(1);
}

main();
