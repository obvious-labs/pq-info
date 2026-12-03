# Security Policy

## Scope

This repository contains a static Astro site deployed to Cloudflare Pages, plus a small Pages Function (`functions/api/ssl-check.js`) that proxies the public SSL Labs API. There is no user data store, no authentication, and no cryptographic infrastructure behind this site: it is a content and diagnostic resource.

## Reporting a Vulnerability

Use GitHub's private vulnerability reporting on this repository (Security tab → Report a vulnerability). Do not open a public issue for a security report.

Please include a description of the issue, steps to reproduce, and any relevant request or response evidence. You can expect an initial response within 7 days.

## Notes

- The site serves only static content and Markdown editions; there is no dynamic user input beyond the SSL checker's hostname field, which is validated server-side.
- SSL checker results are cached for 30 minutes and contain only public SSL Labs data.
