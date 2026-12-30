(function () {
  // Keep this in sync with app.js's own API_URL.
  var API_URL = 'https://script.google.com/macros/s/AKfycbzOmxD4-mc6ZfcQOvojFifrOhC0CfulUSYwZbsqWD2JCGI4aD9bunW0ZCf0S6Ju102GfQ/exec';

  var statusLine = document.getElementById('statusLine');
  var tourIconNav = document.getElementById('tourIconNav');

  function apiGet(params) {
    // _ts busts any browser/CDN caching of this GET request.
    var url = API_URL + '?' + Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&') + '&_ts=' + Date.now();
    return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); });
  }

  var TOUR_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9.5" r="1.5"></circle><path d="M21 16l-5.5-5.5L7 18"></path></svg>';
  var CLOCK_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3.5 2"></path></svg>';
  var TINTS = ['tint-1', 'tint-2', 'tint-3'];

  // Same facility-tour schedule for every public tour (Discovery), 15 runs
  // every 30 min — shown in a popover under the Discovery icon, by request
  // ("add a new icon ... on the tour timing for each public tour. Place
  // the icon under discovery icon").
  var TOUR_TIMES = [
    '1000 hrs', '1030 hrs', '1100 hrs', '1130 hrs', '1200 hrs', '1230 hrs',
    '1300 hrs', '1330 hrs', '1400 hrs', '1430 hrs', '1500 hrs', '1530 hrs',
    '1600 hrs', '1630 hrs', '1700 hrs',
  ];
  var TOUR_TIMES_HTML = TOUR_TIMES.map(function (t) { return '<li>' + t + '</li>'; }).join('');

  // This page is now just a directory — each card links to that discovery's
  // own tour-detail.html page (content/edit logic lives there, see that
  // file), by request ("I would like to see EEE Discovery on a new page if
  // I press EEE... same as aero discovery").
  // Card titles read "... Discovery Facility Tour" — the stored tour name
  // itself is left unchanged on the backend.
  function facilityTourName(name) {
    return /Facility Tour/i.test(name) ? name : name.replace(/Discovery\s*$/, 'Discovery Facility Tour');
  }

  function render(statusData) {
    tourIconNav.innerHTML = '';
    statusData.tours.forEach(function (tour, i) {
      var link = document.createElement('a');
      link.className = 'home-card big ' + TINTS[i % TINTS.length];
      link.href = 'tour-detail.html?tour=' + encodeURIComponent(tour.id);
      link.innerHTML =
        '<span class="home-card-icon-stack">' +
          '<span class="home-card-icon">' + TOUR_ICON + '</span>' +
          '<button type="button" class="home-card-timing" data-timing-btn aria-expanded="false">' +
            CLOCK_ICON + '<span>15 runs</span>' +
          '</button>' +
        '</span>' +
        '<span class="home-card-text"><h2>' + facilityTourName(tour.name).replace(/\bCEP\b/g, 'DCEP') + '</h2><p>' + String(tour.shortDescription || '').replace(/\bCEP\b/g, 'DCEP') + '</p></span>' +
        '<div class="tour-timing-panel" hidden>' +
          '<p class="tour-timing-heading">15 Runs · Facility Tour</p>' +
          '<p class="tour-timing-sub">Start Time</p>' +
          '<ul class="tour-timing-list">' + TOUR_TIMES_HTML + '</ul>' +
        '</div>';
      tourIconNav.appendChild(link);
    });
  }

  // Toggle a tour's timing popover without following the card's own link,
  // and close any open popover when clicking elsewhere.
  tourIconNav.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-timing-btn]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var card = btn.closest('.home-card');
    var panel = card.querySelector('.tour-timing-panel');
    var willOpen = panel.hidden;
    closeAllTimingPanels();
    panel.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    card.classList.toggle('timing-open', willOpen);
  });
  document.addEventListener('click', function (e) {
    if (tourIconNav.contains(e.target)) return;
    closeAllTimingPanels();
  });

  function closeAllTimingPanels() {
    tourIconNav.querySelectorAll('.tour-timing-panel').forEach(function (p) { p.hidden = true; });
    tourIconNav.querySelectorAll('[data-timing-btn]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    tourIconNav.querySelectorAll('.home-card').forEach(function (c) { c.classList.remove('timing-open'); });
  }

  function loadStatus() {
    // `page` piggybacks this page's traffic ping on the status request
    // itself, instead of a separate POST — see Code.gs's doGet() comment.
    return apiGet({ action: 'status', page: 'tours-info' }).then(function (data) {
      statusLine.textContent = '';
      render(data);
    }).catch(function () {
      statusLine.textContent = 'Could not load discovery data. Please check your connection and refresh.';
    });
  }

  loadStatus();
})();
