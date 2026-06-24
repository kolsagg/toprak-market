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
const name = filePath.replace(/\\/g, '/').split('/').pop() ?? '';

// Match .env and .env.* (but allow .env.example / .env.sample templates).
if (/^\.env(\..+)?$/.test(name) && !/\.(example|sample|template)$/.test(name)) {
  console.error(
    `Blocked: ${name} holds Shopify tokens and SESSION_SECRET. ` +
      `Edit it manually or use \`shopify hydrogen env pull\`.`,
  );
  process.exit(2);
}

process.exit(0);
