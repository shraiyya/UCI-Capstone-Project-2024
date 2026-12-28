# Security and deployment scope

The supported public demonstration is the static `studio/` application. It processes text in the browser and requires no credentials.

## Historical application

The 2024 React and Node application is retained for reference. Its provider integrations and dependencies need a separate migration before deployment.

The job-provider integration is disabled after removing a client-side credential. Never place a replacement provider secret in a React environment variable or browser bundle.

Previously committed Google Cloud, OAuth, session, and job-provider credentials require revocation or rotation at their providers. Removing files from the current branch does not invalidate credentials or erase history. Rotation has not been verified.

Sample authentication tokens have also been removed. Do not reuse sample credentials or sessions.

## Reporting

Report vulnerabilities privately to the repository owner through the contact link on the GitHub profile. Do not paste credentials or private resume content into public issues.

## Dependency audit

Compatible lockfile updates reduced npm audit findings from 31 to 10 in the historical server and from 99 to 41 in the historical client. Remaining findings include major-version migrations and legacy build tooling. The historical stack is not cleared for deployment. The static Studio has no npm runtime dependencies.
