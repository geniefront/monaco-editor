import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagnose, fixTimeout } from './check.mjs';

test('preserves business and parse errors', () => {
	assert.equal(diagnose('{').code, 'invalid-json');
	assert.equal(diagnose('[]').code, 'object-required');
	assert.equal(diagnose('{"channel":"nightly","timeoutMs":100}').code, 'channel');
	assert.equal(diagnose('{"channel":"pilot","timeiutMs":9000}').code, 'timeout');
	assert.equal(diagnose('{"channel":"production","timeoutMs":5000}'), null);
});

test('fixTimeout returns null for non-timeout issues', () => {
	assert.deepEqual(JSON.parse(fixTimeout('{"channel":"pilot","timeoutMs":0,"note":"keep"}')), {
		channel: 'pilot', timeoutMs: 3000, note: 'keep',
	});
	assert.equal(fixTimeout('{"channel":"unknown","timeoutMs":100}'), null);
});
