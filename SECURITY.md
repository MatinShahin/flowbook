# Security Policy

Flowbook is a static website with no server, accounts or database. Progress, certificates and settings live only in the visitor's browser. Even so, problems such as script injection through lesson content or the Studio, or a flaw in certificate verification, matter to us.

## Reporting a vulnerability

Please **do not** open a public issue. Instead, use GitHub's private reporting: go to the repository's **Security** tab and choose **Report a vulnerability**.

Include:
- what you found and where (file, page or URL),
- steps to reproduce it,
- what an attacker could do with it.

You can expect an acknowledgement within five working days and an update once we have assessed it. When a fix is released we will credit you in the changelog unless you prefer not to be named.

## Supported versions

Only the latest release on the `main` branch receives security fixes.

## Scope

In scope: this repository's code, the lesson format and validator, and the official deployment.
Out of scope: forks and third-party copies, and issues that need a compromised browser or device.
