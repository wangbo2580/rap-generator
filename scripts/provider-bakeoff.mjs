import { mkdir, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fal } from "@fal-ai/client";

const ROOT = process.cwd();
const CASES_PATH = path.join(ROOT, "tests", "provider-bakeoff", "cases.json");
const OUTPUT_ROOT = path.join(ROOT, "artifacts", "provider-bakeoff");

const MODELS = {
  minimax: {
    endpoint: "fal-ai/minimax-music/v2.6",
    estimatedCostUsd: 0.15,
    priceSource: "fal model page checked 2026-09-05",
    buildInput(testCase) {
      return {
        prompt: `${testCase.style}. Target about ${testCase.targetSeconds} seconds. Use only the supplied lyrics; preserve their wording and order.`,
        lyrics: testCase.lyrics,
        lyrics_optimizer: false,
        is_instrumental: false,
        audio_setting: {
          sample_rate: 44100,
          bitrate: 256000,
          format: "mp3"
        }
      };
    }
  },
  lyria: {
    endpoint: "fal-ai/lyria3/pro",
    estimatedCostUsd: 0.08,
    priceSource: "fal model page checked 2026-09-05",
    buildInput(testCase) {
      return {
        prompt: [
          testCase.style,
          `Target duration: about ${testCase.targetSeconds} seconds.`,
          "Perform the exact English lyrics below in the exact order. Do not add, rewrite, or repeat any lines beyond the written repeats.",
          "LYRICS:",
          testCase.lyrics
        ].join("\n")
      };
    }
  }
};

function parseArgs(argv) {
  const options = {
    execute: false,
    models: ["minimax", "lyria"],
    cases: ["fast-flow", "fixed-details"],
    maxCostUsd: 1
  };

  for (const arg of argv) {
    if (arg === "--execute") options.execute = true;
    else if (arg.startsWith("--models=")) options.models = arg.slice(9).split(",").filter(Boolean);
    else if (arg.startsWith("--cases=")) options.cases = arg.slice(8).split(",").filter(Boolean);
    else if (arg.startsWith("--max-cost=")) options.maxCostUsd = Number(arg.slice(11));
    else throw new Error(`Unknown argument: ${arg}`);
  }

  if (!Number.isFinite(options.maxCostUsd) || options.maxCostUsd <= 0) {
    throw new Error("--max-cost must be a positive number");
  }
  for (const model of options.models) {
    if (!MODELS[model]) throw new Error(`Unknown model: ${model}`);
  }
  return options;
}

async function loadLocalFalKey() {
  if (process.env.FAL_KEY?.trim()) return process.env.FAL_KEY.trim();
  const devVarsPath = path.join(ROOT, ".dev.vars");
  const text = await readFile(devVarsPath, "utf8");
  const line = text.split(/\r?\n/).find((entry) => entry.trim().startsWith("FAL_KEY="));
  const value = line?.slice(line.indexOf("=") + 1).trim().replace(/^['"]|['"]$/g, "");
  if (!value) throw new Error("FAL_KEY is missing from the environment and .dev.vars");
  return value;
}

function formatRunId(now = new Date()) {
  return now.toISOString().replace(/[:.]/g, "-");
}

function extractAudio(result) {
  const data = result?.data ?? result;
  const audio = data?.audio;
  if (typeof audio === "string") return { url: audio };
  if (audio?.url) return audio;
  throw new Error("fal result did not contain an audio URL");
}

function extensionFor(audio) {
  if (audio.file_name && path.extname(audio.file_name)) return path.extname(audio.file_name);
  if (audio.content_type === "audio/wav") return ".wav";
  return ".mp3";
}

async function downloadAudio(audio, destination) {
  let lastError;
  for (const waitMs of [0, 2000]) {
    if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
    try {
      const response = await fetch(audio.url, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`audio download failed with HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      await writeFile(destination, bytes);
      return bytes.length;
    } catch (error) {
      lastError = error;
    }
  }

  if (process.platform === "win32") {
    const downloaded = spawnSync(
      "curl.exe",
      ["--fail", "--location", "--silent", "--show-error", "--connect-timeout", "20", "--max-time", "90", "--output", destination, audio.url],
      { stdio: "inherit" }
    );
    if (downloaded.status === 0) {
      const file = await readFile(destination);
      return file.length;
    }
  }

  throw lastError ?? new Error("audio download failed");
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const allCases = JSON.parse(await readFile(CASES_PATH, "utf8"));
  const selectedCases = options.cases.map((id) => {
    const item = allCases.find((testCase) => testCase.id === id);
    if (!item) throw new Error(`Unknown case: ${id}`);
    return item;
  });
  const plan = options.models.flatMap((model) => selectedCases.map((testCase) => ({ model, testCase })));
  const plannedCostUsd = plan.reduce((sum, item) => sum + MODELS[item.model].estimatedCostUsd, 0);

  if (plannedCostUsd > options.maxCostUsd + Number.EPSILON) {
    throw new Error(`Planned cost $${plannedCostUsd.toFixed(2)} exceeds hard limit $${options.maxCostUsd.toFixed(2)}`);
  }

  const summary = {
    mode: options.execute ? "execute" : "dry-run",
    calls: plan.length,
    models: options.models,
    cases: options.cases,
    plannedCostUsd: Number(plannedCostUsd.toFixed(2)),
    hardLimitUsd: options.maxCostUsd
  };
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
  if (!options.execute) return;

  const key = await loadLocalFalKey();
  fal.config({ credentials: key });
  const runId = formatRunId();
  const runDir = path.join(OUTPUT_ROOT, runId);
  await mkdir(runDir, { recursive: true });
  const manifest = {
    runId,
    startedAt: new Date().toISOString(),
    status: "RUNNING",
    plannedCostUsd: Number(plannedCostUsd.toFixed(2)),
    hardLimitUsd: options.maxCostUsd,
    note: "Cost is a public-price estimate until reconciled against the fal billing dashboard.",
    calls: []
  };
  await writeFile(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  for (const [index, item] of plan.entries()) {
    const model = MODELS[item.model];
    const call = {
      index: index + 1,
      model: item.model,
      endpoint: model.endpoint,
      caseId: item.testCase.id,
      caseName: item.testCase.name,
      estimatedCostUsd: model.estimatedCostUsd,
      priceSource: model.priceSource,
      startedAt: new Date().toISOString(),
      status: "SUBMITTING"
    };
    manifest.calls.push(call);
    await writeFile(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    process.stdout.write(`[${index + 1}/${plan.length}] ${item.model} / ${item.testCase.id}\n`);

    const start = Date.now();
    try {
      let previousStatus = "";
      const result = await fal.subscribe(model.endpoint, {
        input: model.buildInput(item.testCase),
        logs: false,
        onEnqueue(requestId) {
          call.requestId = requestId;
          call.status = "QUEUED";
        },
        onQueueUpdate(update) {
          if (update.status !== previousStatus) {
            process.stdout.write(`  status=${update.status}\n`);
            previousStatus = update.status;
          }
        }
      });
      const requestId = result.requestId;
      if (!requestId) throw new Error("fal submission did not return request_id");
      call.requestId = requestId;
      call.status = "COMPLETED";
      const audio = extractAudio(result);
      const fileName = `${String(index + 1).padStart(2, "0")}-${item.model}-${item.testCase.id}${extensionFor(audio)}`;
      const localPath = path.join(runDir, fileName);
      call.bytes = await downloadAudio(audio, localPath);
      call.localPath = localPath;
      call.latencySeconds = Number(((Date.now() - start) / 1000).toFixed(1));
      call.completedAt = new Date().toISOString();
      call.status = "SUCCEEDED";
      if ((result?.data ?? result)?.lyrics) call.returnedLyrics = (result?.data ?? result).lyrics;
      process.stdout.write(`  saved=${localPath}\n`);
    } catch (error) {
      call.status = "FAILED";
      call.completedAt = new Date().toISOString();
      call.latencySeconds = Number(((Date.now() - start) / 1000).toFixed(1));
      call.error = error instanceof Error ? error.message : String(error);
      if (error && typeof error === "object" && "body" in error) call.errorBody = error.body;
      manifest.status = "PARTIAL";
      await writeFile(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
      throw error;
    }
    await writeFile(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  }

  manifest.status = "COMPLETE_AWAITING_HUMAN_SCORING";
  manifest.completedAt = new Date().toISOString();
  manifest.estimatedSpendUsd = Number(manifest.calls.reduce((sum, call) => sum + (call.status === "SUCCEEDED" ? call.estimatedCostUsd : 0), 0).toFixed(2));
  await writeFile(path.join(runDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  process.stdout.write(`manifest=${path.join(runDir, "manifest.json")}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
