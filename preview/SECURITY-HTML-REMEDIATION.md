# DOMA HTML Injection Remediation — Status

Date: 2026-12-30
Target: isolated branch `security/html-injection-hardening`
Base: `main` at `b1359746b371b0eb06aa3db916b9a67d39211583`

## Completed in this branch

- Vendored upstream DOMPurify browser build, pinned to 3.5.2:
  `preview/assets/vendor/dompurify-3.5.2.min.js`
- Added upstream license text:
  `preview/assets/vendor/DOMPURIFY-LICENSE.txt`
- Added fail-closed DOMA wrapper:
  `preview/assets/js/doma-sanitize-html.js`
- Added a browser smoke-test page and test cases:
  `preview/tests/html-sanitizer.test.html`
  `preview/tests/html-sanitizer.test.js`
- Added dependency provenance and integration notes:
  `preview/assets/vendor/README-DOMPURIFY.md`
- Loaded the local library and wrapper from `preview/index.html` before the existing inline application scripts.

## Not yet completed

- Full audit and remediation of every untrusted HTML sink in the application.
- Browser execution of the smoke-test page on a real browser.
- Existing DOMA regression suite and mobile/desktop Preview checks.
- Independent security review and owner acceptance.

## Important safety note

Loading the library does not by itself protect application output. Do not mark the issue resolved until untrusted HTML sinks are explicitly identified and sanitized (or replaced with safe DOM APIs), and the browser/security/regression tests have actually run.

The wrapper intentionally throws if DOMPurify is unavailable. It is not yet proof that all rendering paths call the wrapper.

## Manual test

Serve the repository root over HTTP and open:
`/preview/tests/html-sanitizer.test.html`

A passing smoke page is necessary but not sufficient for release readiness.
