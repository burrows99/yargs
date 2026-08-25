// Diagnostic/evidence script for swe-verify (NOT part of the yargs PR — see
// PR description). swe-verify's process fixture hangs indefinitely (0/23
// probes ever verify) when "program" is node_modules/mocha/bin/mocha.js;
// a plain node ESM entrypoint verifies and fires cleanly. This script
// exercises the exact same scenario as the committed regression test
// (test/usage.mjs: "--help should display hidden options with
// --show-hidden when strip-dashed parser configuration is set" /
// https://github.com/yargs/yargs/issues/2356) directly, with a real
// assertion, so the CLI can observe real behaviour instead of a hang.
import yargs from './index.mjs';

const y = yargs(['--help', '--show-hidden']).options({
  foo: { describe: 'bar', type: 'string', hidden: true },
}).parserConfiguration({ 'strip-dashed': true });

// getHelp() renders the same help text --help would print, without
// needing mocha's checkOutput() harness to capture it.
const help = await y.getHelp();

const expected = [
  'Options:',
  '  --help     Show help                                                 [boolean]',
  '  --version  Show version number                                       [boolean]',
  '  --foo      bar                                                        [string]',
].join('\n');

if (help && help.trim() === expected.trim()) {
  console.log('ASSERT_OK: --foo is shown under --help --show-hidden with strip-dashed enabled');
  process.exit(0);
} else {
  console.log('ASSERT_FAIL: expected --foo to be listed, got:\n' + help);
  process.exit(1);
}
