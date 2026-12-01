export const sample = { channel: 'pilot', timeoutMs: 9000 };

export function fixTimeout(text) {
	if (diagnose(text)?.code !== 'timeout') {
		return null;
	}
	return JSON.stringify({ ...JSON.parse(text), timeoutMs: 3000 }, null, 2);
}

export function diagnose(text) {
	let settings;
	try {
		settings = JSON.parse(text);
	} catch {
		return { code: 'invalid-json', message: 'Use valid JSON.' };
	}
	if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
		return { code: 'object-required', message: 'Use an object of settings.' };
	}
	if (!['pilot', 'production'].includes(settings.channel)) {
		return { code: 'channel', message: 'Channel must be pilot or production.' };
	}
	if (!Number.isInteger(settings.timeoutMs) || settings.timeoutMs < 100 || settings.timeoutMs > 5000) {
		return { code: 'timeout', message: 'Timeout must be an integer from 100 to 5000.' };
	}
	return null;
}
