/* DOMA HTML sanitization wrapper. DOMPurify must be loaded before this file. */
(function (global) {
  "use strict";

  var CONFIG = Object.freeze({
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      "style", "iframe", "object", "embed", "form", "input",
      "button", "textarea", "select", "option", "meta", "base"
    ],
    FORBID_ATTR: ["style", "srcdoc"],
    ALLOW_DATA_ATTR: false,
    SANITIZE_DOM: true
  });

  function domaSanitizeHtml(input) {
    var purifier = global.DOMPurify;
    if (!purifier || typeof purifier.sanitize !== "function") {
      throw new Error("DOMA security: DOMPurify is unavailable; refusing to render HTML.");
    }
    return purifier.sanitize(String(input == null ? "" : input), CONFIG);
  }

  global.domaSanitizeHtml = domaSanitizeHtml;
})(window);
