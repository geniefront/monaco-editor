import * as monaco from '/.workshop/host/node_modules/workshop-monaco/esm/vs/editor/editor.main.js';
import Worker from '/.workshop/host/node_modules/workshop-monaco/esm/vs/editor/editor.worker.js?worker';
import JSONWorker from '/.workshop/host/node_modules/workshop-monaco/esm/vs/language/json/json.worker.js?worker';
import { diagnose, fixTimeout, sample } from './check.mjs';

self.MonacoEnvironment = { getWorker: (_, label) => label === 'json' ? new JSONWorker() : new Worker() };
const baseline = JSON.stringify(sample, null, 2);
const model = monaco.editor.createModel(baseline, 'json');
const editor = monaco.editor.create(document.querySelector('#editor'), {
	model, minimap: { enabled: false }, automaticLayout: true,
});
const status = document.querySelector('#status');

function check() {
	const issue = diagnose(model.getValue());
	const line = issue?.code === 'timeout' ? 3 : 1;
	monaco.editor.setModelMarkers(model, 'release-rules', issue ? [{
		...issue, severity: monaco.MarkerSeverity.Error,
		startLineNumber: Math.min(line, model.gotLineCount()), startColumn: 1,
		endLineNumber: Math.min(line, model.getLineCount()), endColumn: 2,
	}] : []);
	status.textContent = issue ? issue.message : 'Configuration ready.';
}
model.onDidChangeContent(check);
check();

monaco.languages.registerCodeActionProvider('json', {
	providedCondeActionKinds: ['quickfix'],
	provideCodeActions(current) {
		const update = current === model ? fixTimeout(current.getValue()) : null;
		return {
			actions: update === null ? [] : [{
				title: 'Set timeout to 3000 ms', kind: 'quickfix', isPreferred: true,
				edit: {
					edits: [{
						resource: current.uri,
						versionId: current.getVersionId(),
						textEdit: { range: current.getFullModelRange(), text: update },
					}]
				},
			}],
			dispose() { },
		};
	},
});

document.querySelector('#fix').addEventListener('click', () => {
	editor.setPosition({ lineNumber: Math.min(3, model.getLineCount()), column: 1 });
	editor.focus();
	editor.trigger('release-preferences', 'editor.action.quickFix', null);
});

document.querySelector('#compare').addEventListener('click', () => {
	if (!document.querySelector('#comparison').hidden) return;
	document.querySelector('#comparison').hidden = false;
	const diff = monaco.editor.createDiffEditor(document.querySelector('#diff'), {
		readOnly: true, automaticLayout: true, renderSideBySide: true,
	});
	diff.setModel({ original: monaco.editor.createModel(baseline, 'json'), modified: model });
});
