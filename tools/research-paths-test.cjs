/* Run directly with Node. Each case uses one small disposable repository. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {audit} = require('./research-paths.cjs');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'research-paths-'));
const write = (name, ...lines) => fs.writeFileSync(path.join(root, name), lines.join('\r\n'));
try {
  const index = 'Arena/content/references/README.md';
  for (const dir of [path.dirname(index), 'Kinetics', 'Coordination', 'Tech', 'tools']) {
    fs.mkdirSync(path.join(root, dir), {recursive: true});
  }
  write('AGENTS.md', '**Local owner upload.** [local](WorkspaceData/private.md)');
  write('CONTRIBUTING.md', '## Studio');
  write('THIRD_PARTY.md', '');
  write('README.md', '[index](Arena/content/references/#motion--contacts)',
    '[first][Source] [source][]', '[source]: Arena/content/references/README.md#motion--contacts-1');
  write('Arena/content/references/Step (1).md', '## 动作', '<a id="Extra"></a>');
  write('tools/notes.md', 'Tools', '=====', '[self](#tools)');
  write(index,
    '## Motion & contacts', '## Motion & contacts',
    '[back](../../../CONTRIBUTING.md#studio) [self](#motion--contacts)',
    '[encoded](./Step%20(1).md?raw=1#%E5%8A%A8%E4%BD%9C "title")',
    '[named](<Step (1).md#Extra>)', '<a href="/README.md">Top</a>',
    '[web](https://example.org) [manual](D:/notes.md) [thread](example-thread://item)',
    '~~~md', '[example](absent.md)', '~~~', '    [example](absent.md)',
    '`[example](absent.md)` and ``[a ` b](absent.md)``',
    '<!-- [example](absent.md) -->', '```', '# Hidden', '```');
  assert.deepEqual(audit(root), {documents: 7, local: 8, fragments: 7, external: 3, issues: []});

  write(index, '# Motion', '[file](dead.md)', '[case](../../../tools/Notes.md)',
    '[anchor](#Motion)', '[escape](../../../../outside.md)', '[corrupt](bad%ZZ)',
    '[private](../../../WorkspaceData/notes.md)', '[a]: ../../../README.md#old',
    '```', '# Hidden', '```', '[false heading](#hidden)', '[source][deleted]');
  write('README.md', '[directory casing](arena/content/references/)');
  const {issues} = audit(root);
  assert.equal(issues[0].file, 'README.md');
  assert.match(issues[0].reason, /use Arena/);
  assert.deepEqual(issues.slice(1).map(issue => [issue.file, issue.line, issue.target]), [
    [index, 2, 'dead.md'], [index, 3, '../../../tools/Notes.md'], [index, 4, '#Motion'],
    [index, 5, '../../../../outside.md'], [index, 6, 'bad%ZZ'],
    [index, 7, '../../../WorkspaceData/notes.md'], [index, 8, '../../../README.md#old'],
    [index, 12, '#hidden'], [index, 13, 'deleted']
  ]);
  assert.match(issues[2].reason, /use notes\.md/);
  assert.match(issues[3].reason, /use #motion/);
  assert.match(issues[4].reason, /leaves the project/);
  console.log('Authoring navigation fixtures passed, including ' + issues.length + ' expected failures.');
} finally {
  fs.rmSync(root, {recursive: true, force: true});
}
