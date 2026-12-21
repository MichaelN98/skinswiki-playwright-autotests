// Writes a short Markdown summary of a Playwright JSON report (used in CI job summaries).
import { readFileSync, appendFileSync } from 'node:fs';

const [, , file = 'results.json'] = process.argv;
const report = JSON.parse(readFileSync(file, 'utf8'));
const rows = [];
const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0, expectedFail: 0 };

const walk = (suite, path = []) => {
  const here = suite.title ? [...path, suite.title] : path;
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      const last = t.results[t.results.length - 1];
      const title = [...here.slice(1), spec.title].join(' › ');
      if (t.status === 'skipped') counts.skipped++;
      else if (t.status === 'flaky') counts.flaky++;
      else if (t.status === 'expected') {
        if (t.expectedStatus === 'failed') counts.expectedFail++;
        else counts.passed++;
      } else {
        counts.failed++;
        const msg = (last?.error?.message || '').replace(/\u001b\[[0-9;]*m/g, '');
        const firstLines = msg.split('\n').filter(Boolean).slice(0, 4).join(' ⏎ ');
        rows.push(`| ${title} | ${firstLines.replace(/\|/g, '\\|').slice(0, 400)} |`);
      }
    }
  }
  for (const s of suite.suites || []) walk(s, here);
};
report.suites.forEach((s) => walk(s));

let md = `### Results\n\n✅ passed: ${counts.passed} · ❌ failed: ${counts.failed} · ⚠️ flaky: ${counts.flaky} · 🐞 known issues (expected to fail): ${counts.expectedFail} · ⏭ skipped: ${counts.skipped}\n\n`;
if (rows.length) md += `| Test | Error |\n|---|---|\n${rows.join('\n')}\n`;
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
