/* DOMA Research — Travel Assistant + Amazon Product Research.
   DOMA is the destination: search, results and analysis render inside DOMA.
   No invented data: live prices / Amazon revenue / search volume only come
   from a licensed provider endpoint the owner connects in Settings below.
   Destination weather/place data: Open-Meteo + Wikipedia (real, no key).
   Keyword relations: Datamuse (real, no key). */
(function () {
  'use strict';
  if (typeof document === 'undefined') { /* node test export below */ }
  else if (window.__DOMA_RESEARCH__) return; else window.__DOMA_RESEARCH__ = true;

  function num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---- pure logic (unit-tested) ---- */
  function filterProducts(list, s) {
    return (list || []).filter(function (p) {
      if (s.priceMin != null && !(num(p.price) >= s.priceMin)) return false;
      if (s.priceMax != null && !(num(p.price) <= s.priceMax)) return false;
      if (s.revenueMin != null && !(num(p.monthlyRevenue) >= s.revenueMin)) return false;
      if (s.salesMin != null && !(num(p.monthlySales) >= s.salesMin)) return false;
      if (s.reviewsMax != null && !(num(p.reviews) <= s.reviewsMax)) return false;
      if (s.ratingMin != null && !(num(p.rating) >= s.ratingMin)) return false;
      if (s.sellersMax != null && !(num(p.sellers) <= s.sellersMax)) return false;
      return true;
    }).sort(function (a, b) { return opportunityScore(b) - opportunityScore(a); });
  }
  function opportunityScore(p) {
    var rev = num(p.monthlyRevenue) || 0, revs = num(p.reviews) || 0,
        sellers = num(p.sellers) || 1, rating = num(p.rating) || 0;
    return Math.round((Math.log10(rev + 1) * 20) + (rating * 8) - (Math.log10(revs + 1) * 10) - (sellers * 2));
  }
  function longTail(seeds, related) {
    var mods = ['for home', 'for kitchen', 'small', 'portable', 'best', 'set', 'with case', 'for travel', 'easy clean', 'stainless steel'];
    var out = [], seen = {};
    function add(k) { k = k.trim().toLowerCase(); if (k && !seen[k]) { seen[k] = 1; out.push(k); } }
    seeds.forEach(add);
    (related || []).slice(0, 20).forEach(add);
    seeds.forEach(function (s) { mods.forEach(function (m) { add(s + ' ' + m); }); });
    return out.slice(0, 60);
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { filterProducts: filterProducts, opportunityScore: opportunityScore, longTail: longTail, esc: esc };
  }
  if (typeof document === 'undefined') return;

  /* ---- provider settings (owner keys live only here, in this browser) ---- */
  var LS = 'doma-research:providers';
  function providers() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } }
  function saveProviders(p) { localStorage.setItem(LS, JSON.stringify(p)); }

  function fetchJSON(url, key) {
    var opts = { headers: {} };
    if (key) opts.headers['Authorization'] = 'Bearer ' + key;
    return fetch(url, opts).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function qs(obj) {
    return Object.keys(obj).filter(function (k) { return obj[k] !== '' && obj[k] != null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(obj[k]); }).join('&');
  }
  function asArray(data) {
    if (Array.isArray(data)) return data;
    if (!data) return [];
    return data.results || data.data || data.items || data.products || data.offers || [];
  }

  /* ---- UI ---- */
  var css = document.createElement('style');
  css.textContent =
    '.dr-btn{display:block;width:100%;text-align:start;margin:8px 0;padding:14px;font-size:16px;font-weight:700;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '#domaResearch{direction:ltr;text-align:left;position:fixed;inset:0;width:100vw;height:100dvh;z-index:99998;background:#0b1220;display:none;overflow:auto}' +
    '#domaResearch .dr-card{width:100%;min-height:100dvh;box-sizing:border-box;margin:0;background:#101827;color:#eef2f8;border-radius:0;padding:28px clamp(16px,4vw,56px);font-family:system-ui,sans-serif}' +
    '#domaResearch h2{margin:4px 0 16px;font-size:clamp(26px,4vw,40px)}#domaResearch h3{margin:16px 0 8px;font-size:16px}' +
    '.dr-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}' +
    '.dr-tabs button{padding:8px 12px;border-radius:999px;border:1px solid #3a4a66;background:#182238;color:#eef2f8;cursor:pointer}' +
    '.dr-tabs button.on{background:#0e7490;border-color:#0e7490}' +
    '.dr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;max-width:1200px}' +
    '#domaResearch label{font-size:12px;color:#aebbd2;display:block}' +
    '#domaResearch input,#domaResearch select{width:100%;box-sizing:border-box;margin-top:3px;padding:9px;border-radius:10px;border:1px solid #3a4a66;background:#0b1220;color:#fff}' +
    '.dr-go{margin-top:12px;padding:11px 18px;border:0;border-radius:12px;background:#0e7490;color:#fff;font-weight:700;cursor:pointer}' +
    '.dr-close{float:inline-end;background:none;border:0;color:#fff;font-size:20px;cursor:pointer}' +
    '.dr-res{margin-top:14px;line-height:1.55}.dr-item{border:1px solid #2b3a55;border-radius:12px;padding:10px;margin:8px 0}' +
    '.dr-src{font-size:12px;color:#93a5c2}.dr-warn{border:1px solid #92600a;background:#2a1f08;border-radius:12px;padding:10px}' +
    '#domaResearch table{width:100%;border-collapse:collapse;font-size:13px}#domaResearch td,#domaResearch th{border-bottom:1px solid #2b3a55;padding:6px;text-align:start}';
  document.head.appendChild(css);

  var panel = document.createElement('div');
  panel.id = 'domaResearch';
  panel.innerHTML = '<div class="dr-card"><button class="dr-close" id="drClose" aria-label="Close">✕</button>' +
    '<h2 id="drTitle">Travel Assistant</h2><div class="dr-tabs" id="drTabs"></div>' +
    '<div id="drBody"></div><div class="dr-res" id="drRes"></div></div>';
  document.body.appendChild(panel);
  var title = panel.querySelector('#drTitle'), tabsEl = panel.querySelector('#drTabs'),
      bodyEl = panel.querySelector('#drBody'), resEl = panel.querySelector('#drRes');
  panel.querySelector('#drClose').onclick = function () { panel.style.display = 'none'; };

  function field(label, id, type, ph) {
    return '<label>' + esc(label) + '<input id="' + id + '" type="' + (type || 'text') + '" placeholder="' + esc(ph || '') + '"></label>';
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function busy() { resEl.innerHTML = '<p>DOMA is researching…</p>'; }
  function fail(e) { resEl.innerHTML = '<div class="dr-warn">Research failed: ' + esc(e.message || e) + '</div>'; }
  function stamp(src) { return '<p class="dr-src">Source: ' + esc(src) + ' · Updated: ' + esc(new Date().toLocaleString()) + '</p>'; }
  function notConnected(what) {
    return '<div class="dr-warn"><strong>Data Source Not Connected.</strong> ' + esc(what) +
      ' needs a licensed provider. Add its endpoint + key in <em>Provider Settings</em> below — DOMA will then search and show real results here, inside DOMA. No numbers are invented meanwhile.</div>';
  }
  function settingsHTML() {
    var p = providers();
    return '<h3>Provider Settings (keys stay in this browser only)</h3><div class="dr-grid">' +
      '<label>Travel provider endpoint<input id="drTravelEp" value="' + esc(p.travelEp || '') + '" placeholder="https://provider.example/search"></label>' +
      '<label>Travel API key<input id="drTravelKey" type="password" value="' + esc(p.travelKey || '') + '"></label>' +
      '<label>Amazon America data endpoint<input id="drAmzEp" value="' + esc(p.amzEp || '') + '" placeholder="https://provider.example/amazon-us"></label>' +
      '<label>Amazon data API key<input id="drAmzKey" type="password" value="' + esc(p.amzKey || '') + '"></label>' +
      '<label>Keyword data endpoint<input id="drKwEp" value="' + esc(p.kwEp || '') + '"></label>' +
      '<label>Keyword API key<input id="drKwKey" type="password" value="' + esc(p.kwKey || '') + '"></label></div>' +
      '<button class="dr-go" id="drSaveProv" type="button">Save provider settings</button>';
  }
  function wireSettings() {
    var b = document.getElementById('drSaveProv');
    if (b) b.onclick = function () {
      saveProviders({ travelEp: val('drTravelEp'), travelKey: val('drTravelKey'),
        amzEp: val('drAmzEp'), amzKey: val('drAmzKey'), kwEp: val('drKwEp'), kwKey: val('drKwKey') });
      resEl.innerHTML = '<p>Saved. Run the search again — results will appear here inside DOMA.</p>';
    };
  }

  /* ---- Travel ---- */
  function travelForm(kind) {
    bodyEl.innerHTML = '<div class="dr-grid">' +
      field('From', 'drFrom', 'text', 'Kuwait') + field('Destination country / city', 'drTo', 'text', 'Dubai') +
      field('Departure date', 'drDep', 'date') + field('Return date', 'drRet', 'date') +
      field('People', 'drPeople', 'number', '2') + field('Budget (total)', 'drBudget', 'number', '500') +
      field('Duration (nights)', 'drNights', 'number', '3') + field('Travel month (1-12)', 'drMonth', 'number', '1') +
      field('Travel year', 'drYear', 'number', '2027') +
      field('Preferences', 'drPref', 'text', 'direct, near beach…') + '</div>' +
      '<button class="dr-go" id="drGo" type="button">Search inside DOMA</button>' + settingsHTML();
    wireSettings(); resEl.innerHTML = '';
    document.getElementById('drGo').onclick = function () { travelSearch(kind); };
  }
  function travelSearch(kind) {
    var q = { type: kind, from: val('drFrom'), to: val('drTo'), departure: val('drDep'),
              return: val('drRet'), people: val('drPeople'), budget: val('drBudget'), nights: val('drNights'), month: val('drMonth'), year: val('drYear'), preferences: val('drPref') };
    if (!q.to) { resEl.innerHTML = '<div class="dr-warn">Enter a destination first.</div>'; return; }
    var p = providers();
    if (!p.travelEp) {
      var days = (q.departure && q.return) ? Math.max(1, Math.round((new Date(q.return) - new Date(q.departure)) / 864e5)) : null;
      var per = (days && num(q.budget) && num(q.people)) ? Math.round(num(q.budget) / days / num(q.people)) : null;
      resEl.innerHTML = notConnected('Live ' + kind + ' prices and booking availability') +
        '<div class="dr-item"><strong>Your search, saved in DOMA:</strong> ' + esc(q.from || '—') + ' → ' + esc(q.to) +
        (days ? ' · ' + days + ' nights' : '') + (per ? ' · budget ≈ ' + per + ' / person / day' : '') +
        '<br>Advice: mid-week departures are usually cheaper than weekends; booking flights 3–8 weeks ahead usually beats last-minute prices. This is general advice, not a live price.</div>' + stamp('DOMA analysis of your inputs');
      return;
    }
    busy();
    fetchJSON(p.travelEp + (p.travelEp.indexOf('?') < 0 ? '?' : '&') + qs(q), p.travelKey).then(function (data) {
      var items = asArray(data);
      if (!items.length) { resEl.innerHTML = '<p>No results returned by the provider for these specs.</p>' + stamp(p.travelEp); return; }
      resEl.innerHTML = '<h3>Best options for ' + esc(q.to) + '</h3>' + items.slice(0, 20).map(function (it, i) {
        var price = it.price != null ? it.price : (it.totalPrice != null ? it.totalPrice : '—');
        return '<div class="dr-item">' + (i === 0 ? '<strong>★ DOMA pick</strong><br>' : '') +
          '<strong>' + esc(it.name || it.title || it.airline || it.hotel || 'Option') + '</strong> · Price: ' + esc(price) + ' ' + esc(it.currency || '') +
          (it.duration ? ' · Duration: ' + esc(it.duration) : '') + (it.stops != null ? ' · Stops: ' + esc(it.stops) : '') +
          (it.rating ? ' · Rating: ' + esc(it.rating) : '') + (it.cancellation ? ' · Cancellation: ' + esc(it.cancellation) : '') +
          (it.availability ? ' · Availability: ' + esc(it.availability) : '') +
          (it.bookingUrl ? '<br><a href="' + esc(it.bookingUrl) + '" target="_blank" rel="noopener">Book (only after you choose)</a>' : '') + '</div>';
      }).join('') + stamp(p.travelEp);
    }).catch(fail);
  }
  function destinationForm() {
    bodyEl.innerHTML = '<div class="dr-grid">' + field('Country / city', 'drDest', 'text', 'Egypt, Palestine, Kuwait, Dubai, Iran…') + '</div>' +
      '<button class="dr-go" id="drGo" type="button">Research destination</button>';
    resEl.innerHTML = '';
    document.getElementById('drGo').onclick = function () {
      var name = val('drDest'); if (!name) return; busy();
      fetchJSON('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=' + encodeURIComponent(name))
        .then(function (g) {
          var place = g.results && g.results[0];
          if (!place) throw new Error('Place not found: ' + name);
          var wx = fetchJSON('https://api.open-meteo.com/v1/forecast?latitude=' + place.latitude + '&longitude=' + place.longitude +
            '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto');
          var wiki = fetchJSON('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(place.name))
            .catch(function () { return null; });
          return Promise.all([wx, wiki]).then(function (r) { return { place: place, wx: r[0], wiki: r[1] }; });
        }).then(function (r) {
          var d = r.wx.daily, rows = d.time.map(function (t, i) {
            return '<tr><td>' + esc(t) + '</td><td>' + esc(d.temperature_2m_min[i]) + '° – ' + esc(d.temperature_2m_max[i]) + '°C</td><td>Rain ' + esc(d.precipitation_probability_max[i] == null ? '—' : d.precipitation_probability_max[i] + '%') + '</td></tr>';
          }).join('');
          resEl.innerHTML = '<h3>' + esc(r.place.name) + ', ' + esc(r.place.country || '') + '</h3>' +
            (r.wiki && r.wiki.extract ? '<p>' + esc(r.wiki.extract) + '</p>' : '') +
            '<h3>Weather — next 7 days</h3><table>' + rows + '</table>' +
            '<p>Travel advice: check the temperatures above against your dates, pack for the range shown, and confirm visa/entry rules for your passport before booking. Ask DOMA chat for sights, transport and a day-by-day plan for ' + esc(r.place.name) + '.</p>' +
            stamp('Open-Meteo (weather/geocoding) + Wikipedia (place summary)');
        }).catch(fail);
    };
  }

  /* ---- Amazon Product Research (Amazon America) ---- */
  function productForm() {
    bodyEl.innerHTML = '<div class="dr-grid">' +
      field('Category / keyword', 'drCat', 'text', 'garlic press') +
      field('Price min ($)', 'drPMin', 'number') + field('Price max ($)', 'drPMax', 'number') +
      field('Monthly revenue min ($)', 'drRevMin', 'number') + field('Monthly sales min', 'drSalesMin', 'number') +
      field('Reviews max', 'drRevMax', 'number') + field('Rating min', 'drRating', 'number') +
      field('Sellers max', 'drSellers', 'number') + '</div>' +
      '<button class="dr-go" id="drGo" type="button">Find products inside DOMA</button>' + settingsHTML();
    wireSettings(); resEl.innerHTML = '';
    document.getElementById('drGo').onclick = function () {
      var specs = { priceMin: num(val('drPMin')), priceMax: num(val('drPMax')), revenueMin: num(val('drRevMin')),
        salesMin: num(val('drSalesMin')), reviewsMax: num(val('drRevMax')), ratingMin: num(val('drRating')), sellersMax: num(val('drSellers')) };
      var p = providers();
      if (!p.amzEp) { resEl.innerHTML = notConnected('Amazon America product, revenue and sales data'); return; }
      busy();
      fetchJSON(p.amzEp + (p.amzEp.indexOf('?') < 0 ? '?' : '&') + qs({ marketplace: 'amazon.com', keyword: val('drCat') }), p.amzKey)
        .then(function (data) {
          var items = filterProducts(asArray(data), specs);
          if (!items.length) { resEl.innerHTML = '<p>No products match all your specs. Loosen one filter and search again.</p>' + stamp(p.amzEp); return; }
          resEl.innerHTML = '<h3>Matching products — Amazon America</h3>' + items.slice(0, 30).map(function (it) {
            return '<div class="dr-item">' + (it.image ? '<img src="' + esc(it.image) + '" alt="" style="max-width:90px;float:inline-end;border-radius:8px">' : '') +
              '<strong>' + esc(it.title || it.name || '') + '</strong><br>ASIN: ' + esc(it.asin || '—') + ' · Price: $' + esc(it.price) +
              ' · Rating: ' + esc(it.rating == null ? '—' : it.rating) + ' · Reviews: ' + esc(it.reviews == null ? '—' : it.reviews) +
              ' · Sellers: ' + esc(it.sellers == null ? '—' : it.sellers) +
              '<br>Monthly sales (Estimate): ' + esc(it.monthlySales == null ? '—' : it.monthlySales) +
              ' · Monthly revenue (Estimate): $' + esc(it.monthlyRevenue == null ? '—' : it.monthlyRevenue) +
              ' · Opportunity score: ' + opportunityScore(it) + '</div>';
          }).join('') + stamp(p.amzEp + ' · sales/revenue are provider estimates, not Amazon-official figures');
        }).catch(fail);
    };
  }
  function keywordForm() {
    bodyEl.innerHTML = '<div class="dr-grid">' + field('Seed keywords (1–3, comma separated)', 'drSeeds', 'text', 'garlic press') + '</div>' +
      '<button class="dr-go" id="drGo" type="button">Find keywords inside DOMA</button>' + settingsHTML();
    wireSettings(); resEl.innerHTML = '';
    document.getElementById('drGo').onclick = function () {
      var seeds = val('drSeeds').split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
      if (!seeds.length) return; busy();
      Promise.all(seeds.map(function (s) {
        return fetchJSON('https://api.datamuse.com/words?max=20&ml=' + encodeURIComponent(s)).catch(function () { return []; });
      })).then(function (lists) {
        var related = [];
        lists.forEach(function (l) { l.forEach(function (w) { related.push(w.word); }); });
        var kws = longTail(seeds, related);
        var p = providers();
        var render = function (metrics) {
          resEl.innerHTML = '<h3>Keywords for: ' + esc(seeds.join(', ')) + '</h3><table><tr><th>Keyword</th><th>Search Volume</th><th>Competing Products</th><th>IQ / Opportunity</th></tr>' +
            kws.map(function (k) {
              var m = metrics && metrics[k];
              return '<tr><td>' + esc(k) + '</td><td>' + esc(m ? m.searchVolume : 'Data Source Not Connected') +
                '</td><td>' + esc(m ? m.competingProducts : '—') + '</td><td>' + esc(m ? m.iqScore : '—') + '</td></tr>';
            }).join('') + '</table>' +
            (metrics ? stamp(p.kwEp) : '<p class="dr-src">Long-tail keywords: DOMA generation from your seed · ' + esc(new Date().toLocaleString()) +
              '. Search volume needs a licensed keyword provider — connect it in Provider Settings; no volume numbers are invented.</p>');
        };
        if (!p.kwEp) { render(null); return; }
        fetchJSON(p.kwEp + (p.kwEp.indexOf('?') < 0 ? '?' : '&') + qs({ marketplace: 'amazon.com', keywords: kws.join(',') }), p.kwKey)
          .then(function (data) {
            var metrics = {};
            asArray(data).forEach(function (m) { metrics[String(m.keyword || '').toLowerCase()] = m; });
            render(metrics);
          }).catch(function () { render(null); });
      }).catch(fail);
    };
  }

  /* ---- open / tabs / sidebar buttons ---- */
  var VIEWS = {
    travel: { title: 'Travel Assistant', tabs: [
      ['Flights', function () { travelForm('flights'); }],
      ['Hotels', function () { travelForm('hotels'); }],
      ['Tickets', function () { travelForm('tickets'); }],
      ['Destinations', destinationForm],
      ['Travel Advice', destinationForm] ] },
    amazon: { title: 'Amazon Product Research', tabs: [
      ['DOMA Product Finder', productForm],
      ['DOMA Keyword Finder', keywordForm] ] }
  };
  function open(kind) {
    var v = VIEWS[kind]; title.textContent = v.title; tabsEl.innerHTML = '';
    v.tabs.forEach(function (t, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t[0];
      b.onclick = function () {
        tabsEl.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); t[1]();
      };
      if (i === 0) b.classList.add('on');
      tabsEl.appendChild(b);
    });
    panel.style.display = 'block';
    v.tabs[0][1]();
  }
  function addButtons() { ['domaTravelAssistant','domaProductSearch'].forEach(function(id){var e=document.getElementById(id);if(e)e.remove();});
    if (document.getElementById('domaResearchBtns')) return;
    var host = document.querySelector('#history,#drawer,#sidebar');
    if (!host) return;
    var d = document.createElement('div'); d.id = 'domaResearchBtns';
    d.innerHTML = '<button type="button" class="dr-btn" id="drBtnTravel">✈ Travel Assistant</button>' +
                  '<button type="button" class="dr-btn" id="drBtnAmazon">🛒 Amazon Product Research</button>';
    host.appendChild(d);
    d.querySelector('#drBtnTravel').onclick = function () { open('travel'); };
    d.querySelector('#drBtnAmazon').onclick = function () { open('amazon'); };
  }
  setInterval(addButtons, 700); addButtons();
})();
