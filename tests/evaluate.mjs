import { cases } from './matching-fixtures.mjs';
import { analyze } from '../studio/engine.mjs';

for (const strategy of ['literal', 'aliases']) {
  let exact = 0, total = 0;
  const errors = [];
  for (const item of cases) {
    const report = analyze(item.resume, item.job, strategy);
    const actual = Object.fromEntries(report.rows.map(row => [row.name,row.evidence?.level ?? 0]));
    for (const name of new Set([...Object.keys(item.expected), ...Object.keys(actual)])) {
      total += 1;
      if (actual[name] === item.expected[name]) exact += 1;
      else errors.push({case:item.id, skill:name, expected:item.expected[name], actual:actual[name] ?? 'not detected'});
    }
  }
  console.log(strategy, JSON.stringify({cases: cases.length, exact, total, accuracy:exact/total, errors}));
}
