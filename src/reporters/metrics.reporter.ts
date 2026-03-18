import type {
  Reporter,
  FullConfig,
  Suite,
  TestCase,
  TestResult,
  FullResult,
} from "@playwright/test/reporter";
import * as fs from "fs";
import * as path from "path";

interface TestMetric {
  runId: string;
  timestamp: string;
  name: string;
  suite: string;
  project: string;
  tags: string[];
  status: string;
  durationMs: number;
  retries: number;
  workerIndex: number;
}

interface MetricsReport {
  runId: string;
  timestamp: string;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  totalDurationMs: number;
  tests: TestMetric[];
}

class MetricsReporter implements Reporter {
  private outputDir: string;
  private runId: string;
  private timestamp: string;
  private metrics: TestMetric[] = [];
  private startTime = 0;

  constructor(options: { outputDir?: string } = {}) {
    this.outputDir = options.outputDir ?? "test-metrics";
    this.runId = `run-${Date.now()}`;
    this.timestamp = new Date().toISOString();
  }

  onBegin(_config: FullConfig, _suite: Suite): void {
    this.startTime = Date.now();
    fs.mkdirSync(this.outputDir, { recursive: true });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const tags = test.title.match(/@\w[\w-]*/g) ?? [];
    const suiteParts = test.titlePath();

    this.metrics.push({
      runId: this.runId,
      timestamp: this.timestamp,
      name: test.title,
      suite: suiteParts.slice(0, -1).join(" > "),
      project: test.parent?.project()?.name ?? "unknown",
      tags,
      status: result.status,
      durationMs: result.duration,
      retries: result.retry,
      workerIndex: result.workerIndex,
    });
  }

  onEnd(result: FullResult): void {
    const totalDurationMs = Date.now() - this.startTime;

    const report: MetricsReport = {
      runId: this.runId,
      timestamp: this.timestamp,
      totalTests: this.metrics.length,
      passed: this.metrics.filter((m) => m.status === "passed").length,
      failed: this.metrics.filter((m) => m.status === "failed").length,
      skipped: this.metrics.filter((m) => m.status === "skipped").length,
      flaky: this.metrics.filter((m) => m.retries > 0 && m.status === "passed").length,
      totalDurationMs,
      tests: this.metrics,
    };

    const outFile = path.join(this.outputDir, `${this.runId}.json`);
    fs.writeFileSync(outFile, JSON.stringify(report, null, 2));

    const latestFile = path.join(this.outputDir, "latest.json");
    fs.writeFileSync(latestFile, JSON.stringify(report, null, 2));

    console.log(
      `\n📊 Metrics written: ${outFile} (${report.totalTests} tests, ${report.passed} passed, ${report.failed} failed, ${report.flaky} flaky)`
    );
  }
}

export default MetricsReporter;
