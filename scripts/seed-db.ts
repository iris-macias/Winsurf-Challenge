import * as dotenv from "dotenv";
import * as https from "https";
import * as http from "http";

dotenv.config();

const API_BASE = (process.env.API_BASE_URL ?? "http://127.0.0.1:5000/api").replace(/\/?$/, "/");
const USER = process.env.ADMIN_USER ?? "admin";
const PASS = process.env.ADMIN_PASSWORD ?? "";

const SEED_BOOKS: Array<{
  title: string;
  author: string;
  price: number;
  category: string;
  stock: number;
}> = [
  { title: "Clean Code", author: "Robert C. Martin", price: 29.99, category: "Engineering", stock: 10 },
  { title: "The Pragmatic Programmer", author: "David Thomas", price: 34.99, category: "Engineering", stock: 8 },
  { title: "Refactoring", author: "Martin Fowler", price: 39.99, category: "Engineering", stock: 5 },
  { title: "Domain-Driven Design", author: "Eric Evans", price: 44.99, category: "Architecture", stock: 6 },
  { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", price: 49.99, category: "Architecture", stock: 4 },
];

function post(path: string, body: object): Promise<{ status: number; data: string }> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const auth = Buffer.from(`${USER}:${PASS}`).toString("base64");
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
        Authorization: `Basic ${auth}`,
      },
    };

    const requester = url.protocol === "https:" ? https : http;
    const req = requester.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, data }));
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log(`Seeding database via ${API_BASE}books ...`);
  let created = 0;

  for (const book of SEED_BOOKS) {
    const result = await post("books", book);
    if (result.status === 201 || result.status === 200) {
      console.log(`  ✓ Created: ${book.title}`);
      created++;
    } else {
      console.warn(`  ⚠ Skipped (${result.status}): ${book.title} — ${result.data}`);
    }
  }

  console.log(`\nDone. ${created}/${SEED_BOOKS.length} books seeded.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
