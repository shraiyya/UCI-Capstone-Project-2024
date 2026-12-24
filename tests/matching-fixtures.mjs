// Synthetic career scenarios with manually labeled examples and misses.
// Each label describes whether the résumé proves a named skill in that posting.
export const cases = [
  {id:'retrieval', job:'Required:\nRAG and model evaluation\nPreferred:\nK8s', resume:'Built a retrieval augmented generation pipeline.\nDesigned an eval harness.\nLearning Kubernetes.', expected:{'Retrieval-augmented generation':2,'Model evaluation':2,'Kubernetes':0}},
  {id:'frontend', job:'Required:\nReact and accessibility\nNice to have:\nCI/CD', resume:'Shipped ReactJS screens that met WCAG.\nSkills: Github Actions', expected:{'React':2,'Accessibility':2,'Continuous integration':1}},
  {id:'data', job:'Required:\nPostgreSQL and SQL for ETL\nPreferred:\nAmazon Web Services', resume:'Built data pipelines using Postgres.\nDesigned SQL views.\nSkills: AWS', expected:{'PostgreSQL':2,'SQL':2,'Data pipelines':2,'AWS':1}},
  {id:'backend', job:'Node.js HTTP API and Docker', resume:'Implemented a RESTful API in NodeJS with a Dockerfile.', expected:{'Node.js':2,'API design':2,'Docker':2}},
  {id:'no-embellishment', job:'PyTorch, Python, and TypeScript', resume:'Developed TypeScript code.\nNo experience with PyTorch.\nSkills: Python', expected:{'PyTorch':0,'Python':1,'TypeScript':2}},
  {id:'abstain', job:'Consumer insights and relationship management', resume:'Built relationships with community teams.', expected:{}},
  {id:'noise', job:'React and SQL', resume:'Created reactive layouts in HTML.\nUsed SQLite for local caching.', expected:{'React':0,'SQL':0}},
  {id:'analytics', job:'A/B testing, Tableau, and pandas', resume:'Designed controlled experiments.\nBuilt data visualization for metrics.\nSkills: pandas', expected:{'A/B testing':2,'Data visualization':2,'Pandas':1}},
  {id:'optional-transition', job:'Preferred:\nInfrastructure as code\nRequired:\nMachine learning, NLP', resume:'Built sklearn estimators.\nNever used Terraform.\nInterests: NLP', expected:{'Terraform':0,'Machine learning':2,'Natural language processing':1}},
  {id:'explicit-ignore', job:'Node.js required\nNo prior Docker experience required', resume:'Shipped a Node.js service.', expected:{'Node.js':2}},
  {id:'mixed-line', job:'Docker and Kubernetes', resume:'Used Docker but no experience with Kubernetes.', expected:{'Docker':2,'Kubernetes':0}},
  {id:'unknown-negation-failure', job:'Python and Docker', resume:'Built services without Docker using Python.', expected:{'Python':2,'Docker':0}},
  {id:'educational-completion', job:'Natural language processing and Python', resume:'Built an NLP text classifier with CPython.', expected:{'Natural language processing':2,'Python':2}}
];
