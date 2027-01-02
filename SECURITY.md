# Security

## Report a problem

Please do not open a public issue for a security problem. Report it privately:

1. Open [Security, Report a vulnerability](https://github.com/ahmeeedo/medo-design_system/security/advisories/new).
2. Say which package and version it is, how to reproduce it and what someone could do with it.

You get an answer within a week. A fix comes as a new version of the package, with an entry in the changelog.

## Supported versions

Only the latest version of `@med-o/ui` and `@med-o/design-tokens` gets fixes.

## What the components do and what they leave to you

- `href` accepts web addresses, `mailto:`, `tel:` and relative paths. Addresses that run code, such as `javascript:`, are dropped.
- `UploadField` checks type, size and number of files in the browser. That helps people, it does not protect your server: check every file there again.
- `EmbedConsent` loads the embed after consent. Limit what it may do with `sandbox` and `allow`.
- Form checks in the browser can be skipped. Validate the data on the server.
