# Preview service-worker cleanup

Preview intentionally does not register a service worker; this preserves the existing reload-loop fix. Runtime cleanup unregisters only a service worker whose scope exactly matches the current Preview directory and removes only Cache Storage entries prefixed with doma-preview-. Production scope and caches are untouched.
