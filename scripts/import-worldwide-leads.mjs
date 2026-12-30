#!/usr/bin/env node
/**
 * OpenChurch Worldwide Colab Lead Importer (Overture Maps + Geofabrik OSM)
 *
 * Safely ingests `.csv`, `.json`, or `.ndjson`/`.jsonl` church lead files without websites,
 * enforces the Open Doors WWL Tier-1/Tier-2 persecution-risk safety gate, normalizes
 * countries, currencies, mobile-money labels, and authentic local greetings, deduplicates
 * slugs deterministically, and writes:
 *   - `<out-dir>/summary.json`
 *   - `<out-dir>/batch-0001.sql`, `batch-0002.sql`, ... (`INSERT OR IGNORE INTO churches ...`)
 *
 * Never contacts any church and never calls external APIs.
 *
 * Usage:
 *   node scripts/import-worldwide-leads.mjs data/nation-kenya-leads.csv --dry-run
 *   node scripts/import-worldwide-leads.mjs overture.ndjson osm.csv --out-dir data/worldwide-import
 */

import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

// Register lightweight synchronous Node 22 hooks so we import `../src/lib/lead-import.ts` directly
// with zero duplicate logic and zero external bundler dependencies.
if (typeof module.registerHooks === 'function') {
  module.registerHooks({
    resolve(specifier, context, nextResolve) {
      if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const base = path.resolve(parentDir, specifier);
        for (const cand of [base, `${base}.ts`, path.join(base, 'index.ts')]) {
          if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
            return {
              url: pathToFileURL(cand).href,
              shortCircuit: true,
              importAttributes: cand.endsWith('.json') ? { type: 'json' } : context.importAttributes
            };
          }
        }
      }
      return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
      if (url.endsWith('.ts')) {
        return nextLoad(url, { ...context, format: 'module-typescript' });
      }
      return nextLoad(url, context);
    }
  });
}

const { importWorldwideLeads, parseLeadRecords } = await import('../src/lib/lead-import.ts');

function printHelp() {
  console.log(`Usage:
  node scripts/import-worldwide-leads.mjs <file1.csv|json|ndjson|jsonl|jsonl.gz> [file2 ...] [options]

Options:
  --input <file>            Input lead file, plain or .gz (may be repeated or passed positionally)
  --out-dir <dir>           Output directory for summary.json & batch-*.sql (default: data/worldwide-import)
  --batch-size <n>          Statements per D1 SQL batch file (default: 250)
  --short-code-base <n>     Optional starting Nokia short_code (default: 0)
  --default-country <name>  Fallback country when input rows omit country
  --allow-restricted        Explicitly include Tier-1 restricted countries as hidden drafts
  --dry-run                 Validate & print summary JSON without writing files
  -h, --help                Show this help message`);
}

function detectFormatFromPath(filePath) {
  const clean = filePath.toLowerCase().endsWith('.gz') ? filePath.slice(0, -3) : filePath;
  const ext = path.extname(clean).toLowerCase();
  if (ext === '.csv') return 'csv';
  if (ext === '.ndjson' || ext === '.jsonl') return 'ndjson';
  if (ext === '.json' || ext === '.geojson') return 'json';
  return undefined;
}

function parseArgs(argv) {
  const inputs = [];
  let outDir = 'data/worldwide-import';
  let batchSize = 250;
  let shortCodeBase = 0;
  let defaultCountry = '';
  let allowRestricted = false;
  let dryRun = false;
  let help = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      help = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--allow-restricted') {
      allowRestricted = true;
    } else if (arg === '--input' && argv[i + 1]) {
      inputs.push(argv[++i]);
    } else if (arg.startsWith('--input=')) {
      inputs.push(arg.slice('--input='.length));
    } else if (arg === '--out-dir' && argv[i + 1]) {
      outDir = argv[++i];
    } else if (arg.startsWith('--out-dir=')) {
      outDir = arg.slice('--out-dir='.length);
    } else if (arg === '--batch-size' && argv[i + 1]) {
      batchSize = Number(argv[++i]) || 250;
    } else if (arg.startsWith('--batch-size=')) {
      batchSize = Number(arg.slice('--batch-size='.length)) || 250;
    } else if (arg === '--short-code-base' && argv[i + 1]) {
      shortCodeBase = Number(argv[++i]) || 0;
    } else if (arg.startsWith('--short-code-base=')) {
      shortCodeBase = Number(arg.slice('--short-code-base='.length)) || 0;
    } else if (arg === '--default-country' && argv[i + 1]) {
      defaultCountry = argv[++i];
    } else if (arg.startsWith('--default-country=')) {
      defaultCountry = arg.slice('--default-country='.length);
    } else if (!arg.startsWith('-')) {
      inputs.push(arg);
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }

  return { inputs, outDir, batchSize, shortCodeBase, defaultCountry, allowRestricted, dryRun, help };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  if (opts.inputs.length === 0 && opts.dryRun) {
    const worldDir = path.resolve('data/world-leads');
    const dataDir = path.resolve('data');
    if (fs.existsSync(worldDir)) {
      const worldFiles = fs
        .readdirSync(worldDir)
        .filter((f) => /\.(jsonl|ndjson|csv)(\.gz)?$/i.test(f))
        .sort()
        .map((f) => path.join('data/world-leads', f));
      opts.inputs.push(...worldFiles);
    } else if (fs.existsSync(dataDir)) {
      const autoFiles = fs
        .readdirSync(dataDir)
        .filter((f) => /^nation-.*-leads\.csv(\.gz)?$/i.test(f))
        .sort()
        .map((f) => path.join('data', f));
      opts.inputs.push(...autoFiles);
    }
  }
  if (opts.inputs.length === 0) {
    printHelp();
    process.exit(1);
  }

  const allRawRecords = [];
  for (const inputFile of opts.inputs) {
    const absPath = path.resolve(inputFile);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Input file not found: ${absPath}`);
    }
    const rawBuf = fs.readFileSync(absPath);
    const content = absPath.toLowerCase().endsWith('.gz')
      ? zlib.gunzipSync(rawBuf).toString('utf8')
      : rawBuf.toString('utf8');
    const format = detectFormatFromPath(absPath);
    const parsed = parseLeadRecords(content, format);
    for (let j = 0; j < parsed.length; j++) allRawRecords.push(parsed[j]);
  }

  const result = importWorldwideLeads(allRawRecords, {
    allowRestricted: opts.allowRestricted,
    batchSize: opts.batchSize,
    shortCodeBase: opts.shortCodeBase,
    defaultCountry: opts.defaultCountry || undefined,
    skipSql: opts.dryRun
  });

  if (opts.dryRun) {
    console.log(JSON.stringify({ dry_run: true, ...result.summary }, null, 2));
    return;
  }

  const outAbs = path.resolve(opts.outDir);
  fs.mkdirSync(outAbs, { recursive: true });

  const summaryPath = path.join(outAbs, 'summary.json');
  fs.writeFileSync(summaryPath, `${JSON.stringify(result.summary, null, 2)}\n`, 'utf8');

  for (const batch of result.batches) {
    const batchPath = path.join(outAbs, batch.filename);
    fs.writeFileSync(batchPath, batch.sql, 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        out_dir: outAbs,
        summary_file: summaryPath,
        ...result.summary
      },
      null,
      2
    )
  );
}

main();
