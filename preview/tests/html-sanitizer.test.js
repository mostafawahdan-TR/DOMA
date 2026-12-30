(function () {
  "use strict";
  var results = [];
  function test(name, fn) {
    try { fn(); results.push({ name: name, pass: true }); }
    catch (error) { results.push({ name: name, pass: false, error: String(error) }); }
  }
  function assert(condition, message) { if (!condition) throw new Error(message); }
  function clean(value) { return window.domaSanitizeHtml(value); }

  test("script elements are removed", function () {
    assert(!/<script\b/i.test(clean('<p>ok</p><script>alert(1)</script>')), "script survived");
  });
  test("event-handler attributes are removed", function () {
    assert(!/onerror\s*=/i.test(clean('<img src=x onerror=alert(1)>')), "onerror survived");
  });
  test("javascript URLs are removed", function () {
    assert(!/javascript:/i.test(clean('<a href="javascript:alert(1)">x</a>')), "javascript URL survived");
  });
  test("SVG payload is removed by HTML profile", function () {
    assert(!/<svg\b/i.test(clean('<svg onload=alert(1)><circle /></svg>')), "SVG survived");
  });
  test("iframes and embedded objects are removed", function () {
    var out = clean('<iframe src="https://evil.example"></iframe><object data="x"></object><embed src="x">');
    assert(!/<(iframe|object|embed)\b/i.test(out), "embedded element survived");
  });
  test("style elements and style attributes are removed", function () {
    var out = clean('<style>body{display:none}</style><p style="background:url(javascript:1)">ok</p>');
    assert(!/<style\b|\sstyle\s*=/i.test(out), "style survived");
  });
  test("forms and form controls are removed", function () {
    assert(!/<(form|input|button|textarea|select)\b/i.test(clean('<form><input><button>x</button></form>')), "form control survived");
  });
  test("safe formatting is preserved", function () {
    var out = clean('<p><strong>DOMA</strong> <em>safe</em> <code>x</code></p>');
    assert(/<strong>DOMA<\/strong>/.test(out) && /<em>safe<\/em>/.test(out), "safe formatting lost");
  });
  test("safe HTTPS links are preserved", function () {
    var out = clean('<a href="https://example.com">link</a>');
    assert(/href="https:\/\/example\.com"/i.test(out), "safe link lost");
  });
  test("missing sanitizer fails closed", function () {
    var original = window.DOMPurify;
    try {
      window.DOMPurify = null;
      var threw = false;
      try { window.domaSanitizeHtml('<img src=x onerror=alert(1)>'); } catch (_) { threw = true; }
      assert(threw, "missing dependency did not throw");
    } finally { window.DOMPurify = original; }
  });

  var passed = results.filter(function (r) { return r.pass; }).length;
  var failed = results.length - passed;
  var output = document.getElementById("results");
  output.textContent = results.map(function (r) {
    return (r.pass ? "PASS " : "FAIL ") + r.name + (r.error ? " — " + r.error : "");
  }).join("\n") + "\n\n" + passed + "/" + results.length + " passed; " + failed + " failed.";
  output.dataset.failed = String(failed);
  document.getElementById("summary").textContent = failed ? "FAILED" : "PASSED";
})();
