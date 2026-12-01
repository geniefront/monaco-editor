import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagnose } from './check.mjs';

test('preserves business and parse errors', () => {
	assert.equal(diagnose('{').code, 'invalid-json');
	assert.equal(diagnose('[]').code, 'object-required');
	assert.equal(diagnose('{"channel":"nightly","timeoutMs":100}').code, 'channel');
	assert.equal(diagnose('{"channel":"pilot","timeiutMs":9000}').code, 'timeout');
	assert.equal(diagnose('{"channel":"production","timeoutMs":5000}'), null);
});
