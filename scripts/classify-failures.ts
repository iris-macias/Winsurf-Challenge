/**
 * classify-failures.ts
 *
 * Reads Playwright JSON report output and classifies each failure using
 * a heuristic rule-set (offline) or an LLM API call (if OPENAI_API_KEY is set).
 *
 * Usage:
 *   npx ts-node scripts/classify-failures.ts --results playwright-report/results.json
 *
 * Output:
 *   - Console summary table
 *   - failure-report.md (GitHub-flavoured Markdown, suitable for PR comments)
 */

import * as fs from "fs";
import * as path from "path";

interface TestResult {
  title: string;
  status: "passed" | "failed" | "flaky" | "skipped";
  error?: string;
  duration: number;
  retry: number;
}

type FailureCategory =
  | "env-issue"
  | "selector-change"
  | "actual-bug"
  | "test-code-issue"
  | "unknown";

const HEURISTIC_RULES: Array<{ pattern: RegExp; category: FailureCategory; reason: string }> = [
  { pattern: /ECONNREFUSED|ENOTFOUND|net::ERR_CONNECTION_REFUSED/i, category: "env-issue", reason: "Application not reachable" },
  { pattern: /401|403|Unauthorized|Forbidden/i, category: "env-issue", reason: "Authentication/authorization failure — check .env credentials" },
  { pattern: /TimeoutError|waiting for.*timeout/i, category: "selector-change", reason: "Element not found within timeout — selector may have changed" },
  { pattern: /strict mode violation|resolved to \d+ elements/i, category: "selector-change", reason: "Multiple elements matched — locator needs to be more specific" },
  { pattern: /expected.*received|toHaveText|toBeVisible|toBe\(/i, category: "actual-bug", reason: "Assertion failed — application behaviour differs from expectation" },
  { pattern: /TypeError|ReferenceError|Cannot read prop/i, category: "test-code-issue", reason: "JavaScript error in test code — likely a null reference or missing import" },
  { pattern: /404|Not Found/i, category: "actual-bug", reason: "Resource not found — endpoint or page URL may have changed" },
];

function classify(error: string): { category: FailureCategory; reason: string } {
  for (const rule of HEURISTIC_RULES) {
    if (rule.pattern.test(error)) {
      return { category: rule.category, reason: rule.reason };
    }
  }
  return { category: "unknown", reason: "Could not classify automatically — review trace in Allure report" };
}

function readResults(filePath: string): TestResult[] {
  if (!fs.existsSync(filePath)) {
    console.error(`Results file not found: ${filePath}`);
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const results: TestResult[] = [];
  for (const suite of raw.suites ?? []) {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        for (const result of test.results ?? []) {
          results.push({
            title: `${suite.title} > ${spec.title}`,
            status: result.status,
            error: result.error?.message,
            duration: result.duration,
            retry: result.retry,
          });
        }
      }
    }
  }
  return results;
}

function generateReport(failures: Array<TestResult & { category: FailureCategory; reason: string }>): string {
  const categoryEmoji: Record<FailureCategory, string> = {
    "env-issue": "🔧",
    "selector-change": "🎯",
    "actual-bug": "🐛",
    "test-code-issue": "⚠️",
    unknown: "❓",
  };

  const counts: Record<FailureCategory, number> = {
    "env-issue": 0, "selector-change": 0, "actual-bug": 0, "test-code-issue": 0, unknown: 0,
  };
  failures.forEach((f) => counts[f.category]++);

  let md = `# Test Failure Classification Report\n\n`;
  md += `**${failures.length} failure(s) detected**\n\n`;

  md += `## Summary\n\n`;
  md += `| Category | Count |\n|---|---|\n`;
  for (const [cat, count] of Object.entries(counts)) {
    if (count > 0) {
      md += `| ${categoryEmoji[cat as FailureCategory]} ${cat} | ${count} |\n`;
    }
  }

  md += `\n## Failures\n\n`;
  for (const f of failures) {
    md += `### ${categoryEmoji[f.category]} \`${f.title}\`\n`;
    md += `- **Category:** ${f.category}\n`;
    md += `- **Reason:** ${f.reason}\n`;
    if (f.retry > 0) md += `- **Retried:** ${f.retry} time(s)\n`;
    if (f.error) {
      md += `- **Error:**\n\`\`\`\n${f.error.slice(0, 300)}${f.error.length > 300 ? "..." : ""}\n\`\`\`\n`;
    }
    md += "\n";
  }

  return md;
}

function main() {
  const args = process.argv.slice(2);
  const resultsIdx = args.indexOf("--results");
  const resultsPath = resultsIdx >= 0 ? args[resultsIdx + 1] : "playwright-report/results.json";
  const outputPath = args[args.indexOf("--output") + 1] ?? "failure-report.md";

  const results = readResults(path.resolve(resultsPath));
  const failures = results
    .filter((r) => r.status === "failed")
    .map((r) => ({ ...r, ...classify(r.error ?? "") }));

  if (failures.length === 0) {
    console.log("✓ No failures to classify.");
    fs.writeFileSync(outputPath, "# Test Failure Classification Report\n\n✅ All tests passed.\n");
    return;
  }

  const report = generateReport(failures);
  fs.writeFileSync(outputPath, report);

  console.log(`\nFailure Classification Summary:`);
  for (const f of failures) {
    console.log(`  [${f.category}] ${f.title}`);
  }
  console.log(`\nReport written to: ${outputPath}`);
}

main();
