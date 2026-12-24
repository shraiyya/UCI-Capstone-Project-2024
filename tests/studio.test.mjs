import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, extract, exportPage, safeUrl } from '../studio/engine.mjs';
import { cases } from './matching-fixtures.mjs';

for (const fixture of cases.filter(item => !item.id.endsWith('-failure'))) {
  test('matching: '+fixture.id, () => {
    const {rows} = analyze(fixture.resume, fixture.job);
    assert.deepEqual(Object.fromEntries(rows.map(row => [row.name,row.evidence?.level ?? 0])), fixture.expected);
  });
}

test('score prioritizes required skills and distinguishes mentions from project evidence', () => {
  const {score,rows} = analyze('Shipped a Python API.\nSkills: React', 'Required:\nPython and Accessibility\nPreferred:\nReact');
  assert.equal(score,50);
  assert.deepEqual(rows.map(r=>r.weight),[2,2,1]);
  assert.equal(rows[0].evidence.quote,'Shipped a Python API.');
  assert.equal(rows[1].evidence,null);
});
test('unknown roles yield no compatibility score', () => assert.equal(analyze('', 'Fluent French speaker').score,null));
test('draft quotes only supplied achievements and excludes learning and emails', () => {
  const draft=extract('Jordan Ellis\nEngineer\nBuilt a React interface.\nCurrently learning Go Language.\nUsed Docker; private@example.com');
  assert.equal(draft.evidence,'Built a React interface.');
  assert.equal(draft.skills,'React');
  assert.equal(draft.url,'');
  assert.equal(extract('private@example.com').name,'');
});
test('exports escape untrusted text and block unsafe URLs', () => {
  const profile={name:'<h1>Injected',headline:'Role',skills:'Python',evidence:'Script-like <b>text</b>',url:'javascript:ignored'};
  const html=exportPage(profile,'linen');
  assert.match(html,/&lt;h1&gt;Injected/);
  assert.match(html,/&lt;b&gt;text&lt;\/b&gt;/);
  assert.doesNotMatch(html,/javascript:|<script|<h1>Injected/);
  assert.equal(safeUrl('https://github.com/example/demo'),'https://github.com/example/demo');
  assert.equal(safeUrl('https://secret:password@example.com'),'');
});

test('negated experience does not remove a supported example from a separate clause', () => {
  const report = analyze("Built a React app, never used Python.\nI do not have experience with Docker.", "React, Python and Docker");
  assert.deepEqual(Object.fromEntries(report.rows.map(row => [row.name,row.evidence?.level ?? 0])), {React:2,Python:0,Docker:0});
});
