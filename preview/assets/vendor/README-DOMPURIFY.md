# DOMA HTML Sanitizer Dependency

- Package: DOMPurify
- Pinned version: 3.5.2
- Upstream: https://github.com/cure53/DOMPurify
- Upstream tag: https://github.com/cure53/DOMPurify/tree/3.5.2
- License declared by upstream package: (MPL-2.0 OR Apache-2.0)
- Vendored browser build: `preview/assets/vendor/dompurify-3.5.2.min.js`
- Upstream license text: `preview/assets/vendor/DOMPURIFY-LICENSE.txt`

The browser build is vendored to avoid a runtime CDN dependency. Keep the version pinned and review upstream security releases before upgrading.

## Local smoke test

Serve the repository root with a local HTTP server, then open:
`/preview/tests/html-sanitizer.test.html`

The test page reports browser-side results. These tests are a focused smoke suite, not a complete security audit and not proof that every application HTML sink is protected.

## Integration status

The wrapper is provided at `preview/assets/js/doma-sanitize-html.js`. It is not considered active in the app until the application loads both scripts in dependency order and all untrusted HTML rendering sinks are audited and routed through the wrapper or replaced with safe DOM APIs.
