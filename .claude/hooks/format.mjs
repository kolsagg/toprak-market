#!/usr/bin/env node
// PostToolUse hook: prettier + eslint --fix on the edited file.
// Best-effort: never blocks the session (always exits 0).
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

let input = '';
try {
  input = readFileSync(0, 'utf8');
} catch {
  process.exit(0);
}

let data;
try {
  data = JSON.parse(input);
} catch {
  process.exit(0);
}

const filePath = data?.tool_input?.file_path ?? '';
if (!/\.(ts|tsx|js|jsx|mjs|css)$/.test(filePath)) process.exit(0);
// Guard against argv flag smuggling: never let a path be parsed as an option.
if (filePath.startsWith('-')) process.exit(0);
// On Windows the bins resolve to .cmd shims; restrict the path to a strict
// allowlist so it can't smuggle shell metacharacters into the batch file
// (CVE-2024-27980). Anything outside the set is skipped, not formatted.
if (/[^A-Za-z0-9_./\\: -]/.test(filePath)) process.exit(0);

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = (args) => {
  try {
    execFileSync(npx, args, {stdio: 'ignore', shell: false});
  } catch {
    // formatting/lint errors are non-fatal for the hook
  }
};

run(['prettier', '--write', '--', filePath]);
// eslint --fix only for JS/TS (skip css)
if (/\.(ts|tsx|js|jsx|mjs)$/.test(filePath)) {
  run(['eslint', '--fix', '--no-error-on-unmatched-pattern', '--', filePath]);
}

process.exit(0);
