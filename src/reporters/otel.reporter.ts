/**
 * OpenTelemetry Reporter for Playwright
 *
 * Emits one OTLP span per test to a configured collector endpoint.
 * When OTEL_EXPORTER_OTLP_ENDPOINT is not set, falls back to console output.
 *
 * Environment variables:
 *   OTEL_EXPORTER_OTLP_ENDPOINT  e.g. http://localhost:4318/v1/traces
 *   OTEL_SERVICE_NAME             defaults to "bookstore-automation"
 */

import type {
  Reporter,
  FullConfig,
  Suite,
  TestCase,
  TestResult,
  FullResult,
} from "@playwright/test/reporter";
import * as http from "http";
import * as https from "https";

interface OtelSpan {
  traceId: string;
  spanId: string;
  name: string;
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  status: { code: number };
  attributes: Array<{ key: string; value: { stringValue?: string; intValue?: number } }>;
}

function randomHex(bytes: number): string {
  return Array.from({ length: bytes }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0")
  ).join("");
}

function toNano(ms: number): string {
  return (BigInt(ms) * 1_000_000n).toString();
}

class OtelReporter implements Reporter {
  private endpoint: string | null;
  private serviceName: string;
  private spans: OtelSpan[] = [];
  private traceId: string;

  constructor() {
    this.endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? null;
    this.serviceName = process.env.OTEL_SERVICE_NAME ?? "bookstore-automation";
    this.traceId = randomHex(16);
  }

  onBegin(_config: FullConfig, _suite: Suite): void {
    if (!this.endpoint) {
      console.log(`ℹ️  OTEL reporter: no OTEL_EXPORTER_OTLP_ENDPOINT set — spans will be logged to console only`);
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const tags = test.title.match(/@\w[\w-]*/g) ?? [];
    const startMs = Date.now() - result.duration;
    const endMs = Date.now();

    const span: OtelSpan = {
      traceId: this.traceId,
      spanId: randomHex(8),
      name: test.title,
      startTimeUnixNano: toNano(startMs),
      endTimeUnixNano: toNano(endMs),
      status: { code: result.status === "passed" ? 1 : 2 },
      attributes: [
        { key: "test.suite", value: { stringValue: test.parent?.title ?? "" } },
        { key: "test.project", value: { stringValue: test.parent?.project()?.name ?? "" } },
        { key: "test.status", value: { stringValue: result.status } },
        { key: "test.tags", value: { stringValue: tags.join(",") } },
        { key: "test.retries", value: { intValue: result.retry } },
        { key: "service.name", value: { stringValue: this.serviceName } },
      ],
    };

    this.spans.push(span);
  }

  onEnd(_result: FullResult): void {
    if (!this.endpoint) {
      console.log(`\n📡 OTEL spans (${this.spans.length} tests):`);
      for (const s of this.spans) {
        const status = s.status.code === 1 ? "✓" : "✗";
        console.log(`  ${status} ${s.name}`);
      }
      return;
    }

    this.exportSpans();
  }

  private exportSpans(): void {
    if (!this.endpoint || this.spans.length === 0) return;

    const payload = JSON.stringify({
      resourceSpans: [
        {
          resource: {
            attributes: [
              { key: "service.name", value: { stringValue: this.serviceName } },
            ],
          },
          scopeSpans: [
            {
              scope: { name: "playwright-otel-reporter" },
              spans: this.spans,
            },
          ],
        },
      ],
    });

    const url = new URL(this.endpoint);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
      },
    };

    const requester = url.protocol === "https:" ? https : http;
    const req = requester.request(options, (res) => {
      if (res.statusCode && res.statusCode < 300) {
        console.log(`✓ OTEL: ${this.spans.length} spans exported to ${this.endpoint}`);
      } else {
        console.warn(`⚠ OTEL export returned HTTP ${res.statusCode}`);
      }
    });
    req.on("error", (err) => console.warn(`⚠ OTEL export failed: ${err.message}`));
    req.write(payload);
    req.end();
  }
}

export default OtelReporter;
