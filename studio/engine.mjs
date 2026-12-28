const limit = 24_000;

// All concepts and aliases are explicit so users can reproduce every match.
export const concepts = {
  'Python': ['python', 'cpython'],
  'TypeScript': ['typescript', 'type script'],
  'JavaScript': ['javascript', 'ecmascript', 'es6'],
  'React': ['react', 'reactjs', 'react.js'],
  'Node.js': ['node.js', 'nodejs', 'node js'],
  'SQL': ['sql', 'structured query language'],
  'PostgreSQL': ['postgresql', 'postgres', 'psql'],
  'AWS': ['aws', 'amazon web services'],
  'Docker': ['docker', 'dockerfile', 'containerization'],
  'Kubernetes': ['kubernetes', 'k8s'],
  'Continuous integration': ['continuous integration', 'ci/cd', 'github actions'],
  'Retrieval-augmented generation': ['retrieval-augmented generation', 'retrieval augmented generation', 'rag'],
  'Model evaluation': ['model evaluation', 'llm evaluation', 'eval harness', 'evals'],
  'Vector search': ['vector search', 'vector retrieval', 'embedding retrieval'],
  'API design': ['api design', 'http api', 'rest api', 'restful api'],
  'A/B testing': ['a/b testing', 'split testing', 'controlled experiments'],
  'Data visualization': ['data visualization', 'data visualisation', 'tableau'],
  'Accessibility': ['accessibility', 'wcag', 'a11y'],
  'Data pipelines': ['data pipelines', 'etl', 'elt'],
  'Terraform': ['terraform', 'infrastructure as code'],
  'Machine learning': ['machine learning', 'scikit-learn', 'sklearn'],
  'Natural language processing': ['natural language processing', 'nlp'],
  'Pandas': ['pandas'],
  'PyTorch': ['pytorch'],
  'Go': ['golang', 'go language']
};

const normalize = (text) => String(text ?? '').slice(0, limit).normalize('NFKC').toLowerCase().replace(/[‐–—]/g,'-');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const contains = (line, term) => new RegExp('(?:^|[^a-z0-9])'+escapeRegExp(term)+'(?:$|[^a-z0-9])','i').test(line);
const clean = text => String(text ?? '').slice(0, limit);
const trimBullet = line => line.trim().replace(/^[-*•]\s*/, '').trim();
const linesOf = text => clean(text).split(/\r?\n/).map(trimBullet).filter(Boolean);
const flags = /\b(no experience|(?:do not|don't|did not|didn't) have experience|no exposure|no prior|not familiar|unfamiliar|never used|learning|currently studying|interested in|want to learn|plan to learn|aspire)\b/;
const action = /\b(built|shipped|designed|created|deployed|developed|implemented|led|evaluated|tested|migrated|maintained|published|delivered|wrote|refactored|used|worked|contributed|cut|improved|reduced)\b/;
const optional = /\b(preferred|nice.to.have|bonus|helpful|desirable|optional|a plus)\b/;

export function matches(text, names) {
  const line = normalize(text);
  return Object.entries(names ?? concepts).filter(([, aliases]) => aliases.some(alias => contains(line, alias))).map(([label]) => label);
}

export function analyze(resume, posting, strategy = 'aliases') {
  const vocabulary = strategy === 'literal' ? Object.fromEntries(Object.keys(concepts).map(x => [x,[normalize(x)]])) : concepts;
  const requirements = new Map();
  let preferred = false;
  const jobLines = linesOf(posting);
  for (const quote of jobLines) {
    const line = normalize(quote);
    if (/^(?:preferred|bonus|nice.to.have)\b.{0,45}:?$/.test(line) && !matches(line).length) {
      preferred = true;
      continue;
    }
    if (/^(?:required|minimum|must.have)\b.{0,45}:?$/.test(line) && !matches(line).length) {
      preferred = false;
      continue;
    }
    if (/\b(?:not required|no prior.*required|optional to know)\b/.test(line)) continue;
    const weight = optional.test(line) || preferred ? 1 : 2;
    for (const name of matches(line, vocabulary)) {
      if (!requirements.has(name) || requirements.get(name).weight < weight) requirements.set(name, { name, weight, quote });
    }
  }
  const evidence = new Map();
  for (const [index, quote] of linesOf(resume).entries()) {
    const clauses = normalize(quote).split(/\bbut\b|[;!]|\.\s|,\s+(?=never|do not|don't|no experience)/);
    for (const clause of clauses) {
      if (flags.test(clause)) continue;
      const level = action.test(clause) ? 2 : 1;
      for (const name of matches(clause, vocabulary)) {
        const denied = vocabulary[name].some(alias => new RegExp(
          '\\bwithout\\s+(?:using\\s+)?' + escapeRegExp(alias) + '(?:$|[^a-z0-9])', 'i'
        ).test(clause));
        if (denied) continue;
        if (!evidence.has(name) || evidence.get(name).level < level) {
          evidence.set(name, { quote, level, line: index + 1 });
        }
      }
    }
  }
  const rows = Array.from(requirements.values(), r => ({...r, evidence: evidence.get(r.name) ?? null}));
  const total = rows.reduce((acc,row) => acc + row.weight * 2,0);
  const points = rows.reduce((acc,row) => acc + row.weight * (row.evidence?.level ?? 0),0);
  return {rows, score: total ? Math.round(100 * points/total) : null, detected: rows.length};
}

export function extract(text) {
  const data = linesOf(text);
  const headline = data[1] && !data[1].includes('@') ? data[1] : '';
  const evidence = data.filter(x => action.test(normalize(x)) && !flags.test(normalize(x)) && !x.includes('@')).slice(0, 6);
  return {
    name: data[0] && !data[0].includes('@') && data[0].length <= 70 ? data[0] : '',
    headline: headline.length <= 120 ? headline : '',
    evidence: evidence.join('\n'),
    skills: matches(evidence.join('\n')).join(', '),
    url: ''
  };
}

export function safeUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; }
  catch { return ''; }
}

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function exportPage(profile, theme) {
  const themes = { linen:['#fffdf7','#1c2941','#47378d'], ink:['#18223b','#fcf9ee','#fae296'], moss:['#eff6e9','#214238','#265e42'] };
  const [background, text, accent] = themes[theme] ?? themes.linen;
  const name = escapeHTML(profile.name.trim());
  const evidence = linesOf(profile.evidence).map(line => '<li>'+escapeHTML(line)+'</li>').join('\n');
  const link = safeUrl(profile.url);
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<style>body{max-width:47rem;margin:11vh auto;padding:0 1.25rem;background:${background};color:${text};font:18px/1.65 system-ui}h1{font:700 clamp(2.6rem,9vw,6rem)/1 Georgia;margin:0}h2{margin-top:2rem}a{color:${accent}}li{margin-block:.5rem}.role{font-size:1.3rem}hr{border:0;border-top:1px solid currentColor;margin:2rem 0}</style>
<main><h1>${name}</h1><p class="role">${escapeHTML(profile.headline)}</p>
${link ? '<a href="'+escapeHTML(link)+'" rel="noopener noreferrer">Project link</a>' : ''}
<hr><h2>Selected work</h2><ul>${evidence}</ul><h2>Skills</h2><p>${escapeHTML(profile.skills)}</p></main></html>`;
}
