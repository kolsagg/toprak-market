#!/usr/bin/env node
// PreToolUse hook: block edits/writes to .env files.
// Exit 2 => Claude Code blocks the tool call and shows stderr to the model.
import {readFileSync} from 'node:fs';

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

// Normalize to what Windows will actually open before matching, so the check
// can't be bypassed by case, trailing dots/spaces, or an NTFS ADS suffix.
const name = (filePath.replace(/\\/g, '/').split('/').pop() ?? '')
  .replace(/::.*$/, '') // strip alternate data stream (e.g. .env::$DATA)
  .replace(/[.\s]+$/, '') // strip Windows trailing dots/spaces
  .toLowerCase(); // Windows filesystem is case-insensitive

// Match .env and .env.* (but allow .env.example / .env.sample templates).
if (/^\.env(\..+)?$/.test(name) && !/\.(example|sample|template)$/.test(name)) {
  console.error(
    `Blocked: ${name} holds Shopify tokens and SESSION_SECRET. ` +
      `Edit it manually or use \`shopify hydrogen env pull\`.`,
  );
  process.exit(2);
}

process.exit(0);
