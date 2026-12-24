import { analyze, extract, exportPage, safeUrl } from './engine.mjs';

const byId = id => document.getElementById(id);
const resume = byId('resume');
const posting = byId('posting');
const results = byId('results');
const editor = byId('profile');
const inputStatus = byId('input-status');
const reviewStatus = byId('review-status');
const approve = byId('approve');
const download = byId('download');
const fileInput = byId('resume-file');

const sampleResume = `Jordan Ellis
Applied AI Engineer
Built a retrieval augmented generation prototype with Python and postgres for a public policy archive.
Designed an eval harness and documented failure cases from 24 test queries.
Shipped a React interface and documented the REST API.
Skills: CI/CD and Docker
Currently learning Kubernetes.`;
const sampleJob = `Applied AI Engineer
Required qualifications:
Python and PostgreSQL for production data applications
Retrieval-augmented generation and model evaluation
Accessibility standards such as WCAG
Preferred:
Continuous integration and Kubernetes`;

function setFields(profile) {
  for (const [key, value] of Object.entries(profile)) editor.elements.namedItem(key).value = value;
  refreshPreview();
}

function readProfile() {
  const keys = ['name', 'headline', 'evidence', 'skills', 'url'];
  return Object.fromEntries(keys.map(key => [key, editor.elements.namedItem(key).value.trim()]));
}

function refreshPreview() {
  approve.checked = false;
  download.disabled = true;
  reviewStatus.textContent = '';
  const profile = readProfile();
  byId('preview-name').textContent = profile.name || 'Your name';
  byId('preview-headline').textContent = profile.headline;
  byId('preview-skills').textContent = profile.skills || 'Add the skills you want to show.';
  const url = safeUrl(profile.url);
  byId('preview-link').hidden = !url;
  if (url) byId('preview-link').href = url;
  else byId('preview-link').removeAttribute('href');
  const entries = (profile.evidence || 'Your examples will appear here.').split(/\r?\n/).filter(s => s.trim());
  const list = byId('preview-work');
  list.replaceChildren(...entries.map(entry => {
    const item = document.createElement('li');
    item.textContent = entry;
    return item;
  }));
  byId('preview').className = 'sheet ' + byId('theme').value;
}

function resultRow(row) {
  const wrap = document.createElement('details');
  wrap.className = 'details';
  const title = document.createElement('summary');
  title.append(document.createTextNode(row.name));
  const status = document.createElement('span');
  const [label, color] = !row.evidence ? ['Gap', 'gap'] : row.evidence.level === 2 ? ['Example', 'backed'] : ['Mention', 'mention'];
  status.textContent = label;
  status.className = 'status ' + color;
  const weight = document.createElement('small');
  weight.textContent = row.weight === 2 ? 'Required' : 'Preferred';
  title.append(status, weight);
  wrap.append(title);

  for (const [heading, quote] of [
    ['Job description', row.quote],
    ['Résumé evidence', row.evidence?.quote ?? 'Add a specific example if you have one.']
  ]) {
    const headingNode = document.createElement('strong');
    headingNode.textContent = heading;
    const block = document.createElement('blockquote');
    block.textContent = quote;
    wrap.append(headingNode, block);
  }
  return wrap;
}

function runComparison() {
  const report = analyze(resume.value, posting.value);
  results.hidden = false;
  byId('score').textContent = report.score === null ? 'N/A' : report.score + '%';
  const backed = report.rows.filter(row => row.evidence?.level === 2).length;
  byId('summary').textContent = report.detected
    ? backed + ' of ' + report.detected + ' recognized skills have a résumé example.'
    : 'No supported skills found. Try a description with named technical requirements.';
  byId('evidence').replaceChildren(...report.rows.map(resultRow));
  inputStatus.textContent = 'Comparison ready.';
}

function invalidate() {
  results.hidden = true;
  inputStatus.textContent = '';
}
resume.addEventListener('input', invalidate);
posting.addEventListener('input', invalidate);

byId('compare-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!resume.value.trim() || !posting.value.trim()) {
    inputStatus.textContent = 'Add résumé text and a job description first.';
    return;
  }
  runComparison();
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (!/\.txt$/i.test(file.name) || file.size > 96_000) {
    inputStatus.textContent = 'Choose a plain-text .txt file under 96 KB.';
    fileInput.value = '';
    return;
  }
  const before = resume.value;
  try {
    const text = await file.text();
    if (fileInput.files[0] !== file || resume.value !== before) return;
    resume.value = text.slice(0, 24000);
    invalidate();
    inputStatus.textContent = text.length > 24000 ? 'Opened the first 24,000 characters.' : 'Résumé text loaded.';
  } catch {
    inputStatus.textContent = 'Could not read the file. Try pasting the text.';
  }
});

byId('sample').addEventListener('click', () => {
  resume.value = sampleResume;
  posting.value = sampleJob;
  fileInput.value = '';
  setFields(extract(sampleResume));
  runComparison();
  inputStatus.textContent = 'Fictional sample loaded. You can edit it.';
});

byId('clear').addEventListener('click', () => {
  byId('compare-form').reset();
  editor.reset();
  invalidate();
  byId('evidence').replaceChildren();
  refreshPreview();
  inputStatus.textContent = 'Workspace cleared.';
});

byId('extract').addEventListener('click', () => {
  if (!resume.value.trim()) {
    reviewStatus.textContent = 'Add résumé text before drafting.';
    return;
  }
  setFields(extract(resume.value));
  reviewStatus.textContent = 'Draft ready. Check the name, headline, and each example before exporting.';
});

editor.addEventListener('input', event => {
  if (event.target === approve) download.disabled = !approve.checked;
  else refreshPreview();
});

editor.addEventListener('submit', event => {
  event.preventDefault();
  if (!approve.checked) return;
  const profile = readProfile();
  if (!profile.name) {
    reviewStatus.textContent = 'Enter a name before exporting.';
    return;
  }
  if (profile.url && !safeUrl(profile.url)) {
    reviewStatus.textContent = 'Provide an HTTPS project link or leave the field blank.';
    return;
  }
  const url = URL.createObjectURL(new Blob([exportPage(profile, byId('theme').value)], {type:'text/html'}));
  const save = document.createElement('a');
  save.href = url;
  save.download = 'portfolio.html';
  save.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  reviewStatus.textContent = 'Portfolio downloaded. Open the HTML file to check it before sharing.';
});
refreshPreview();
