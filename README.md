# Portfolio Builder Studio

[Open the live demo](https://shraiyya.github.io/Portfolio/demos/portfolio-builder/)

Compare a résumé with a job posting, review the supporting examples, and export a portfolio from the evidence you approve. The studio runs in your browser. It needs no account, API key, dependencies, or backend.

## Try it

```bash
python3 -m http.server 8763 --bind 127.0.0.1 --directory studio
```

Open [localhost:8763](http://localhost:8763/). The server delivers static files only. Requires Python 3. The product also works on a plain static HTTPS host.

1. Select **Load sample application** or enter your résumé and a job description.
2. Compare evidence. Expand a row to read the job requirement and its résumé quote.
3. Draft a portfolio. Review extracted lines, edit the fields, and choose one of three themes.
4. Approve the current content and download the standalone HTML. Editing any field clears approval.

[Technical case study, evaluation and limitations](STUDIO.md)

## Credits

The 2024 UC Irvine capstone was created by Shreya Pawaskar, Juee Ashtaputre, and Riya Kulkarni. That React, Node.js and MongoDB application remains available alongside its [original documentation](README-2024.md). The studio is a 2026 AI-assisted modernization. See [security guidance for the archived stack](STUDIO.md#data-security-and-privacy) before using it.

## Checks

Use Node.js 22 or later.

```bash
node --test tests/studio.test.mjs
node tests/evaluate.mjs
```

[Security and historical credential remediation](SECURITY.md)

## Security maintenance update

See [SECURITY.md](SECURITY.md) for the dependency migration, local checks, changed authentication behavior, and deployment requirements. Historical credentials require provider-side revocation.
