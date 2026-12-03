/**
 * Wedding invitation — data-driven replica.
 *
 * All copy, dates, images, videos and toggles come from data/invitation.json.
 * Everything in here is presentation and behaviour: hydration, the opening
 * door, the intro film, music, countdown, scratch card, carousels, venue and
 * RSVP.
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = mqReduce.matches;
  var conn = navigator.connection || navigator.webkitConnection || {};
  var lite = !!(conn.saveData || /2g/.test(conn.effectiveType || ''));
  var scale = function (n) {
    if (lite) return Math.max(3, Math.round(n / 3));
    if (reduceMotion) return Math.max(3, Math.round(n / 2));
    return n;
  };

  var HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

  var timers = { burst: 600, fade: 500, tail: 600, max: 30000, skipAfter: 1000, stalled: 12000, error: 800 };

  function rand(min, max) { return min + Math.random() * (max - min); }
  function heartSVG() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>'; }
  function setText(id, value) {
    var el = $(id);
    if (el && value != null) el.textContent = value;
  }
  function setAttr(id, attr, value) {
    var el = $(id);
    if (el && value != null) el.setAttribute(attr, value);
  }

  /* ======================================================================
     Load the data file
     ====================================================================== */
  var DATA_URL = 'data/invitation.json';

  if (window.location.protocol === 'file:') {
    showDataError('This invitation reads its content from <code>data/invitation.json</code>, and browsers block that read when a page is opened straight from a file. Serve the folder over HTTP — see the README.');
    return;
  }

  fetch(DATA_URL, { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
      return res.json();
    })
    .then(start)
    .catch(function (err) {
      showDataError('The invitation could not read <code>data/invitation.json</code> (' + err.message + '). Check that the file exists and is valid JSON.');
    });

  function showDataError(message) {
    var box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#f7f1e7;color:#3f2a24;font:15px/1.6 Georgia,serif;text-align:center';
    box.innerHTML = '<div style="max-width:420px"><strong style="display:block;font-size:19px;margin-bottom:8px">Invitation data not loaded</strong><p style="margin:0">' + message + '</p></div>';
    document.body.appendChild(box);
  }

  /* ======================================================================
     Hydrate the page from the JSON
     ====================================================================== */
  function start(data) {
    var couple = data.couple || {};
    var wedding = data.wedding || {};
    var venue = data.venue || {};
    var media = data.media || {};
    var texts = data.texts || {};
    var rsvp = data.rsvp || {};
    var settings = data.settings || {};
    var events = (data.events || []).filter(function (e) { return e && e.enabled !== false; });
    var gallery = data.gallery || [];

    hydrate();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();

    /* ---------------- content ---------------- */
    function hydrate() {
      document.title = texts.pageTitle || ((couple.groomName || '') + ' & ' + (couple.brideName || '') + ' — Wedding Invitation').trim();
      if (texts.metaDescription) setAttr('meta-description', 'content', texts.metaDescription);

      /* Door */
      if (media.heroImage) setAttr('door-image', 'src', media.heroImage);
      setText('door-button-label', texts.doorButton || 'You are invited');

      /* Invitation */
      setText('invite-eyebrow', texts.inviteEyebrow);
      setText('groom-name', couple.groomName);
      setText('bride-name', couple.brideName);
      setText('groom-parents', couple.groomParents);
      setText('bride-parents', couple.brideParents);
      setText('invite-ampersand', couple.ampersand || '&');
      setText('knot-line', wedding.knotLine);
      setText('knot-date', wedding.displayDate);
      setText('scroll-text', texts.scrollText || 'Scroll Down');

      if (settings.showFamilyDetails === false) {
        ['groom-parents', 'bride-parents'].forEach(function (id) {
          var el = $(id); if (el) el.hidden = true;
        });
      }

      var showCountdown = settings.showCountdown !== false && wedding.countdownEnabled !== false;
      if (!showCountdown) {
        var cd = $('countdown');
        if (cd) cd.hidden = true;
      }

      /* Florals */
      ['floral-left', 'floral-right'].forEach(function (id) {
        var img = $(id);
        if (!img) return;
        if (media.floralVine) img.setAttribute('data-src', media.floralVine);
        else img.hidden = true;
      });

      /* Save the date */
      if (media.saveTheDateBackground) setAttr('save-date-bg', 'src', media.saveTheDateBackground);
      setAttr('save-date-bg', 'alt', couple.saveTheDateNames || '');
      setText('save-date-eyebrow', texts.saveTheDateEyebrow);
      setText('save-date-names', couple.saveTheDateNames || ((couple.groomName || '') + ' & ' + (couple.brideName || '')).trim());
      setText('scratch-label', texts.scratchLabel);
      setText('scratch-hint', texts.scratchHint);

      var scratchDate = wedding.scratchDate;
      var scratchYear = wedding.scratchYear;
      if (!scratchDate && wedding.displayDate) {
        var parts = String(wedding.displayDate).split(' ');
        scratchYear = parts.pop();
        scratchDate = parts.join(' ');
      }
      setText('scratch-date', scratchDate);
      setText('scratch-year', scratchYear);

      if (settings.showScratchCard === false) {
        var card = $('scratch');
        if (card) card.hidden = true;
        setText('scratch-hint', texts.scratchHint);
        var hint = $('scratch-hint');
        if (hint) hint.hidden = true;
      }

      /* Memories */
      buildGallery();
      /* Functions */
      buildEvents();
      /* Venue */
      buildVenue();
      /* RSVP copy */
      buildRSVP();
      /* Texts for section headings */
      setText('memories-eyebrow', texts.memoriesEyebrow);
      setText('memories-title', texts.memoriesTitle);
      setText('memories-hint', texts.memoriesHint);
      setText('functions-eyebrow', texts.eventsEyebrow);
      setText('functions-title', texts.eventsTitle);
      setText('functions-hint', texts.eventsHint);
      setText('venue-eyebrow', texts.venueEyebrow);
      setText('directions-label', texts.directionsLabel);

      var footer = $('footer-text');
      if (footer) footer.innerHTML = texts.footer || '';

      if (settings.showMusic === false) {
        var mt = $('music-toggle');
        if (mt) mt.hidden = true;
      }
      if (settings.showIntroVideo === false) {
        var intro = $('intro');
        if (intro) intro.remove();
      }
    }

    function buildGallery() {
      var section = $('memories');
      var track = $('memories-track');
      if (!track) return;
      if (settings.showGallery === false || !gallery.length) {
        if (section) section.hidden = true;
        return;
      }
      track.innerHTML = '';
      gallery.forEach(function (item) {
        var wrap = document.createElement('div');
        wrap.className = 'memories__item';
        var img = document.createElement('img');
        img.src = item.image;
        img.alt = item.alt || '';
        img.width = 1500;
        img.height = 1000;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        wrap.appendChild(img);
        track.appendChild(wrap);
      });
    }

    function buildEvents() {
      var section = $('functions');
      var track = $('functions-track');
      if (!track) return;
      if (settings.showEvents === false || !events.length) {
        if (section) section.hidden = true;
        return;
      }
      track.innerHTML = '';
      events.forEach(function (ev) {
        var figure = document.createElement('figure');
        figure.className = 'function';

        var frame = document.createElement('div');
        frame.className = 'function__frame';

        if (ev.video) {
          var video = document.createElement('video');
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = 'none';
          video.setAttribute('data-src', ev.video);
          if (ev.image) video.setAttribute('data-poster', ev.image);
          frame.appendChild(video);
        } else if (ev.image) {
          var still = document.createElement('img');
          still.className = 'function__image';
          still.src = ev.image;
          still.alt = ev.name || '';
          still.loading = 'lazy';
          still.decoding = 'async';
          frame.appendChild(still);
        }

        var caption = document.createElement('figcaption');
        caption.className = 'function__caption';

        var name = document.createElement('p');
        name.className = 'function__name';
        name.textContent = ev.name || '';

        var when = document.createElement('p');
        when.className = 'function__when';
        when.innerHTML = escapeHTML(ev.displayDate || '') + (ev.time ? '<br>' + escapeHTML(ev.time) : '');

        var note = document.createElement('p');
        note.className = 'function__note';
        note.textContent = ev.description || '';

        var place = document.createElement('p');
        place.className = 'function__place';
        place.textContent = ev.venue || '';

        caption.appendChild(name);
        caption.appendChild(when);
        caption.appendChild(note);
        caption.appendChild(place);

        frame.appendChild(caption);
        figure.appendChild(frame);
        track.appendChild(figure);
      });
    }

    function buildVenue() {
      var section = $('venue');
      if (!section) return;
      if (media.venueBackground) setAttr('venue-bg', 'src', media.venueBackground);
      setAttr('venue-bg', 'alt', venue.name || '');

      var title = $('venue-title');
      if (title) {
        title.textContent = texts.venueTitle || '';
        if (venue.name) {
          title.appendChild(document.createElement('br'));
          title.appendChild(document.createTextNode(venue.name));
        }
      }

      var map = $('venue-map');
      var iframe = $('venue-map-iframe');
      if (settings.showMap === false || !venue.mapEmbedUrl) {
        if (map) map.hidden = true;
      } else if (iframe) {
        iframe.src = venue.mapEmbedUrl;
        iframe.title = 'Map showing ' + (venue.name || 'the venue');
      }

      if (!venue.googleMapsUrl) {
        var dir = $('directions');
        if (dir) dir.hidden = true;
      }
    }

    function buildRSVP() {
      var section = $('rsvp');
      if (settings.showRSVP === false) {
        if (section) section.hidden = true;
        return;
      }
      setText('rsvp-eyebrow', texts.rsvpEyebrow);
      setText('rsvp-title', texts.rsvpTitle);
      setText('rsvp-lede', texts.rsvpLede);
      setText('rsvp-couple-names', couple.saveTheDateNames || ((couple.groomName || '') + ' & ' + (couple.brideName || '')).trim());
      setText('rsvp-name-label', rsvp.nameLabel);
      setAttr('rsvp-name-input', 'placeholder', rsvp.namePlaceholder);
      setText('rsvp-phone-label', rsvp.phoneLabel);
      setAttr('rsvp-phone-input', 'placeholder', rsvp.phonePlaceholder);
      setText('rsvp-attend-label', rsvp.attendLabel);
      setText('rsvp-yes', rsvp.yesLabel);
      setText('rsvp-no', rsvp.noLabel);
      setText('rsvp-guests-label', rsvp.guestsLabel);
      setText('rsvp-message-label', rsvp.messageLabel);
      setAttr('rsvp-message-input', 'placeholder', rsvp.messagePlaceholder);
      setText('rsvp-send-label', rsvp.sendLabel);
      setText('rsvp-thanks-title', rsvp.thanksTitle);
      setText('rsvp-thanks-message', rsvp.thanksMessage);
      setText('rsvp-note', rsvp.note);

      var thanksAgain = $('rsvp-again');
      if (thanksAgain && rsvp.thanksAgainLabel) thanksAgain.textContent = rsvp.thanksAgainLabel;
      var regretsAgain = $('rsvp-regrets-again');
      if (regretsAgain && rsvp.regretsAgainLabel) regretsAgain.textContent = rsvp.regretsAgainLabel;
      setText('rsvp-regrets-message', rsvp.regretsMessage);

      var regretsTitle = $('rsvp-regrets-title');
      var guest = $('rsvp-regrets-name');
      if (regretsTitle && guest) {
        regretsTitle.textContent = (rsvp.regretsTitle || 'You will be missed,') + ' ';
        regretsTitle.appendChild(guest);
      }
    }

    function escapeHTML(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    /* ======================================================================
       Behaviour
       ====================================================================== */
    function wire() {
      var burstEl = $('burst');
      var petalsEl = $('petals');
      var invite = $('invite');

      /* ---------- 1. Ambient hearts ---------- */
      if (settings.showHearts !== false) {
        var heartCount = Number(settings.heartsCount || 30);
        document.querySelectorAll('[data-hearts]').forEach(function (el) {
          floatingHearts(el, scale(heartCount));
        });
      }

      function floatingHearts(container, count) {
        var html = '';
        for (var i = 0; i < count; i++) {
          html += '<div class="hearts__item" style="' +
            'left:' + rand(0, 100) + '%;' +
            'font-size:' + rand(14, 32) + 'px;' +
            'opacity:' + rand(0.5, 0.9) + ';' +
            '--drift:' + rand(-6, 6) + 'vw;' +
            '--duration:' + rand(7, 14) + 's;' +
            '--delay:' + rand(0, 8) + 's' +
            '">' + heartSVG() + '</div>';
        }
        container.innerHTML = html;
      }

      function burstHearts(container, count) {
        var colors = ['gold', 'rose', 'cream'];
        var html = '';
        for (var i = 0; i < count; i++) {
          var color = Math.random() > 0.6 ? colors[0] : (Math.random() > 0.5 ? colors[1] : colors[2]);
          html += '<div class="burst__item burst__item--' + color + '" style="' +
            'left:' + rand(45, 55) + '%;' +
            'font-size:' + rand(18, 60) + 'px;' +
            '--tx:' + rand(-45, 45) + 'vw;' +
            '--rot:' + rand(-30, 30) + 'deg;' +
            '--duration:' + rand(1.6, 2.8) + 's;' +
            '--delay:' + rand(0, 0.4) + 's' +
            '">' + heartSVG() + '</div>';
        }
        container.innerHTML = html;
        container.hidden = false;
      }

      function dropPetals(container, revealed) {
        if (!container) return;
        var count = scale(revealed ? 24 : 12);
        var html = '';
        for (var i = 0; i < count; i++) {
          var size = rand(10, 26);
          html += '<span class="petals__item petals__item--' + (Math.random() > 0.5 ? 'rose' : 'red') + '" style="' +
            'left:' + rand(0, 100) + '%;' +
            'width:' + size + 'px;' +
            'height:' + (size * 0.7) + 'px;' +
            '--drift:' + rand(-15, 15) + 'vw;' +
            '--rot:' + rand(360, 900) + 'deg;' +
            '--duration:' + rand(6, 12) + 's;' +
            '--delay:' + rand(0, revealed ? 5 : 2) + 's' +
            '"></span>';
        }
        container.innerHTML = html;
        container.hidden = false;
      }

      /* ---------- 2. Music ---------- */
      var music = media.backgroundMusic && settings.showMusic !== false ? new Audio() : null;
      var isPlaying = false;
      if (music) {
        music.preload = 'none';
        music.loop = true;
        music.volume = 0;
        music.src = media.backgroundMusic;
      }

      var musicToggle = $('music-toggle');
      function paintMusic(on) {
        if (!musicToggle) return;
        musicToggle.classList.toggle('is-muted', !on);
        musicToggle.setAttribute('aria-pressed', String(on));
        musicToggle.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
      }
      function fadeIn() {
        if (!music) return;
        var started = performance.now();
        (function step(now) {
          var p = Math.max(0, Math.min(1, (now - started) / 2500));
          music.volume = 0.55 * p;
          if (p < 1) requestAnimationFrame(step);
        })(started);
      }
      function playMusic() {
        if (!music) return;
        music.play().then(fadeIn).catch(function () {});
      }
      if (music) {
        music.addEventListener('play', function () { isPlaying = true; paintMusic(true); });
        music.addEventListener('pause', function () { isPlaying = false; paintMusic(false); });
        paintMusic(false);
        if (musicToggle) {
          musicToggle.addEventListener('click', function () {
            if (music.paused) playMusic();
            else music.pause();
          });
        }
      }

      /* ---------- 3. Opening door ---------- */
      var door = $('door');
      var openBtn = $('open-invite');
      var intro = $('intro');
      var opened = false;

      if (openBtn) {
        openBtn.addEventListener('click', function () {
          if (opened) return;
          opened = true;

          ['floral-left', 'floral-right'].forEach(function (id) {
            var img = $(id);
            if (img && img.getAttribute('data-src')) {
              img.src = img.getAttribute('data-src');
              img.removeAttribute('data-src');
            }
          });

          burstHearts(burstEl, scale(36));
          if (door) door.classList.add('is-opening');

          playMusic();

          setTimeout(function () {
            if (door) door.remove();
            playIntro();
          }, timers.burst);
        }, { once: true });
      }

      /* ---------- 4. Intro film ---------- */
      function finishIntro() {
        if (intro) intro.remove();
        root.classList.remove('is-sealed');
        if (invite) invite.classList.add('is-visible');
        var hint = $('invite-scroll');
        if (hint) {
          setTimeout(function () {
            if (window.scrollY <= 0x50) hint.classList.add('is-visible');
          }, 1050);
        }
      }

      function playIntro() {
        var video = $('intro-video');
        if (!video || lite || !intro) {
          if (intro) intro.remove();
          finishIntro();
          return;
        }

        intro.hidden = false;
        var loader = $('intro-loader');
        var progress = $('intro-progress');
        var skip = $('intro-skip');
        var timeouts = [];
        var progressTimer = 0;
        var stallTimer = 0;
        var ended = false;
        var startedFlag = false;
        var cancelled = false;

        function later(fn, ms) {
          var id = setTimeout(fn, ms);
          timeouts.push(id);
          return id;
        }
        function cleanup() {
          timeouts.forEach(clearTimeout);
          clearInterval(progressTimer);
          clearInterval(stallTimer);
        }
        function done() {
          if (cancelled) return;
          cancelled = true;
          cleanup();
          try {
            video.pause();
            video.removeAttribute('src');
            video.load();
          } catch (e) { /* noop */ }
          intro.remove();
          finishIntro();
        }
        function fadeOut(ms) {
          if (cancelled) return;
          intro.classList.add('is-fading');
          later(done, ms);
        }
        function setLoading(on) { if (loader) loader.hidden = !on; }

        function paintProgress() {
          if (!progress || startedFlag) return;
          var label = 'Loading the film\u2026';
          try {
            if (video.duration && video.buffered && video.buffered.length) {
              var end = video.buffered.end(video.buffered.length - 1);
              var pct = Math.min(99, Math.round((end / video.duration) * 100));
              if (pct > 0) label += ' ' + pct + '%';
            }
          } catch (e) { /* noop */ }
          progress.textContent = label;
        }

        progressTimer = setInterval(paintProgress, 400);
        video.addEventListener('progress', paintProgress);

        later(function () {
          if (!startedFlag) fadeOut(timers.fade);
        }, timers.stalled);

        var lastTime = 0, lastStamp = 0, slowTicks = 0;
        stallTimer = setInterval(function () {
          if (cancelled) return;
          var now = Date.now();
          if (!startedFlag) { lastStamp = 0; return; }
          if (!lastStamp) { lastStamp = now; lastTime = video.currentTime; return; }
          var dt = (now - lastStamp) / 1000;
          var dv = video.currentTime - lastTime;
          lastStamp = now;
          lastTime = video.currentTime;
          if (dt <= 0) return;
          slowTicks = dv / dt < 0.5 ? slowTicks + 1 : 0;
          if (slowTicks >= 2) { clearInterval(stallTimer); fadeOut(timers.fade); }
        }, 1500);

        later(function () { fadeOut(timers.fade); }, timers.max);

        if (skip) {
          later(function () { if (!cancelled) skip.hidden = false; }, timers.skipAfter);
          skip.addEventListener('click', function () { fadeOut(timers.fade / 3); });
        }

        video.addEventListener('playing', function () {
          startedFlag = true;
          clearInterval(stallTimer);
          clearInterval(progressTimer);
          setLoading(false);
          if (skip) skip.hidden = false;
        });

        video.addEventListener('waiting', function () {
          if (cancelled) return;
          startedFlag = false;
          if (progress) progress.textContent = 'Buffering\u2026';
          setLoading(true);
        });

        video.addEventListener('timeupdate', function () {
          if (cancelled || !video.duration) return;
          if (video.duration - video.currentTime <= timers.tail / 1000) fadeOut(timers.fade);
        });

        video.addEventListener('ended', function () { fadeOut(timers.fade); });
        video.addEventListener('error', function () {
          clearTimeout(stallTimer);
          fadeOut(timers.error);
        });

        function attempt() {
          if (cancelled) return;
          video.muted = true;
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        }
        attempt();
        video.addEventListener('loadeddata', attempt);
        video.addEventListener('canplay', attempt);
        intro.addEventListener('click', function (e) {
          if (e.target !== skip) attempt();
        });
      }

      /* ---------- 5. Countdown ---------- */
      var countdownEl = $('countdown');
      var showCountdown = settings.showCountdown !== false && wedding.countdownEnabled !== false;
      if (countdownEl && showCountdown && wedding.date) {
        var labels = wedding.countdownLabels || ['Days', 'Hours', 'Minutes', 'Seconds'];
        countdownEl.innerHTML = labels.map(function (label) {
          return '<div class="countdown__cell">' +
            '<div class="countdown__value">00</div>' +
            '<div class="countdown__label">' + escapeHTML(label) + '</div>' +
            '</div>';
        }).join('');

        var values = countdownEl.querySelectorAll('.countdown__value');
        var target = new Date(wedding.date).getTime();

        (function tick() {
          var distance = Math.max(0, target - Date.now());
          var parts = [
            Math.floor(distance / 86400000),
            Math.floor((distance % 86400000) / 3600000),
            Math.floor((distance % 3600000) / 60000),
            Math.floor((distance % 60000) / 1000)
          ];
          parts.forEach(function (value, i) {
            if (values[i]) values[i].textContent = String(value).padStart(2, '0');
          });
          setTimeout(tick, 1000);
        })();
      }

      /* ---------- 6. Scratch card ---------- */
      var scratch = $('scratch');
      var foil = $('scratch-foil');
      var hand = $('scratch-hand');
      var revealed = false;

      if (scratch && foil && settings.showScratchCard !== false) {
        var ctx = sizeFoil(foil);
        if (ctx) initScratch(ctx);
      }

      function sizeFoil(canvas) {
        var rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        var dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        var c = canvas.getContext('2d');
        if (!c) return null;
        c.scale(dpr, dpr);

        var gradient = c.createLinearGradient(0, 0, rect.width, rect.height);
        gradient.addColorStop(0, '#c9972f');
        gradient.addColorStop(0.35, '#f6e2a0');
        gradient.addColorStop(0.55, '#d9ab3c');
        gradient.addColorStop(0.8, '#f9edc0');
        gradient.addColorStop(1, '#b9862a');
        c.fillStyle = gradient;
        c.fillRect(0, 0, rect.width, rect.height);

        c.fillStyle = 'rgba(255,255,255,0.35)';
        for (var i = 0; i < 60; i++) {
          c.beginPath();
          c.arc(Math.random() * rect.width, Math.random() * rect.height, Math.random() * 2, 0, Math.PI * 2);
          c.fill();
        }

        c.fillStyle = 'rgba(90,60,10,0.75)';
        c.font = '600 15px "Playfair Display", serif';
        c.textAlign = 'center';
        c.fillText('Scratch here', rect.width / 2, rect.height / 2 + 5);
        return c;
      }

      function scrubbedRatio(canvas) {
        var pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        var clear = 0;
        for (var i = 3; i < pixels.length; i += 96) {
          if (pixels[i] === 0) clear++;
        }
        return clear / Math.ceil(pixels.length / 96);
      }

      function initScratch(c) {
        var pressing = false;
        var handTimer = 0;

        function showHandSoon() {
          clearTimeout(handTimer);
          if (!hand || revealed) return;
          handTimer = setTimeout(function () { hand.hidden = false; }, 2200);
        }
        function hideHand() {
          clearTimeout(handTimer);
          if (hand) hand.hidden = true;
        }

        function rub(clientX, clientY) {
          if (revealed) return;
          hideHand();
          var rect = foil.getBoundingClientRect();
          c.globalCompositeOperation = 'destination-out';
          c.beginPath();
          c.arc(clientX - rect.left, clientY - rect.top, 26, 0, Math.PI * 2);
          c.fill();

          if (scrubbedRatio(foil) > 0.2 && !revealed) {
            revealed = true;
            scratch.classList.add('is-revealed');
            dropPetals(petalsEl, true);
            setText('scratch-hint', texts.scratchHintRevealed || 'See you there!');
          }
        }

        foil.addEventListener('pointerdown', function (e) {
          pressing = true;
          try { foil.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
          dropPetals(petalsEl, false);
          rub(e.clientX, e.clientY);
        });
        foil.addEventListener('pointermove', function (e) {
          if (pressing) rub(e.clientX, e.clientY);
        });
        function release() { pressing = false; showHandSoon(); }
        foil.addEventListener('pointerup', release);
        foil.addEventListener('pointerleave', release);

        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            if (!entries[0] || !entries[0].isIntersecting) return;
            io.disconnect();
            showHandSoon();
          }, { threshold: 0.4 });
          io.observe(scratch);
        } else {
          showHandSoon();
        }
      }

      /* ---------- 7. Memories coverflow ---------- */
      (function memories() {
        var track = $('memories-track');
        if (!track) return;
        var items = Array.prototype.slice.call(track.children);
        var queued = false;

        function paint() {
          queued = false;
          var trackRect = track.getBoundingClientRect();
          var center = trackRect.left + trackRect.width / 2;
          items.forEach(function (item) {
            var rect = item.getBoundingClientRect();
            var offset = rect.left + rect.width / 2 - center;
            var closeness = Math.min(1, Math.abs(offset) / (trackRect.width / 2 || 1));
            item.style.transform = 'scale(' + (1 - 0.32 * closeness).toFixed(3) + ') ' +
              'rotate(' + (offset / (trackRect.width || 1) * 6).toFixed(2) + 'deg)';
            item.style.opacity = (1 - 0.45 * closeness).toFixed(3);
            item.style.zIndex = String(Math.round(100 - closeness * 50));
          });
        }
        function schedule() {
          if (!queued) queued = requestAnimationFrame(paint);
        }
        function center(item) {
          track.scrollTo({
            left: item.offsetLeft - track.clientWidth / 2 + item.clientWidth / 2,
            behavior: 'smooth'
          });
        }

        items.forEach(function (item) {
          item.addEventListener('click', function () { center(item); });
        });
        track.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        paint();

        var third = items[2];
        if (third) track.scrollLeft = third.offsetLeft - track.clientWidth / 2 + third.clientWidth / 2;
      })();

      /* ---------- 8. Function films ---------- */
      (function functions() {
        var track = $('functions-track');
        var prev = $('functions-prev');
        var next = $('functions-next');
        if (!track) return;

        var drag = { active: false, startX: 0, scrollLeft: 0 };
        function updateArrows() {
          if (prev) prev.classList.toggle('is-active', track.scrollLeft > 2);
          if (next) next.classList.toggle('is-active', track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
        }
        function step(direction) {
          var first = track.querySelector('figure');
          var amount = first ? first.offsetWidth + 32 : 360;
          track.scrollTo({ left: track.scrollLeft + direction * amount, behavior: 'smooth' });
        }

        if (prev) prev.addEventListener('click', function () { step(-1); });
        if (next) next.addEventListener('click', function () { step(1); });

        track.addEventListener('mousedown', function (e) {
          drag.active = true;
          drag.startX = e.pageX - track.offsetLeft;
          drag.scrollLeft = track.scrollLeft;
          track.style.cursor = 'grabbing';
        });
        function endDrag() {
          drag.active = false;
          track.style.cursor = 'grab';
        }
        track.addEventListener('mouseleave', endDrag);
        track.addEventListener('mouseup', endDrag);
        track.addEventListener('mousemove', function (e) {
          if (!drag.active) return;
          e.preventDefault();
          track.scrollLeft = drag.scrollLeft - (e.pageX - track.offsetLeft - drag.startX) * 1.4;
        });
        track.addEventListener('scroll', updateArrows, { passive: true });
        window.addEventListener('resize', updateArrows);
        updateArrows();

        /* Films are fetched one at a time, only as they approach the screen. */
        var frames = Array.prototype.slice.call(track.querySelectorAll('.function__frame'));
        var queue = [];
        var loadingFrame = null;
        var near = [];
        var visible = [];
        var pinned = [];
        var allowPlaying = lite ? 1 : 2;

        function videoOf(frame) { return frame.querySelector('video'); }

        function tell(frame) { frame.classList.add('is-told'); }
        function tellSoon(frame) {
          if (frame.dataset.telling) return;
          frame.dataset.telling = '1';
          setTimeout(function () { tell(frame); }, 1000);
        }

        function pump() {
          if (loadingFrame || !queue.length) return;
          var frame = queue.shift();
          var video = videoOf(frame);
          if (!video || video.getAttribute('src')) { pump(); return; }
          loadingFrame = frame;

          function finishLoad() {
            video.removeEventListener('loadeddata', finishLoad);
            video.removeEventListener('error', finishLoad);
            if (loadingFrame === frame) loadingFrame = null;
            sync();
            pump();
          }
          video.addEventListener('loadeddata', finishLoad);
          video.addEventListener('error', finishLoad);
          video.preload = 'auto';
          video.src = video.dataset.src;
          video.load();
          setTimeout(function () { if (loadingFrame === frame) finishLoad(); }, 8000);
        }

        function request(frame) {
          var video = videoOf(frame);
          if (!video || video.getAttribute('src') || queue.indexOf(frame) !== -1) return;
          if (loadingFrame === frame) return;
          queue.push(frame);
          pump();
        }

        function unload(frame) {
          var video = videoOf(frame);
          if (!video || !video.getAttribute('src')) return;
          var at = queue.indexOf(frame);
          if (at !== -1) queue.splice(at, 1);
          try {
            video.pause();
            video.removeAttribute('src');
            video.load();
          } catch (e) { /* noop */ }
          frame.classList.remove('is-playing');
        }

        frames.forEach(function (frame) {
          var video = videoOf(frame);
          if (!video) return;
          video.addEventListener('playing', function () { frame.classList.add('is-playing'); });
          video.addEventListener('pause', function () { frame.classList.remove('is-playing'); });
          video.addEventListener('emptied', function () { frame.classList.remove('is-playing'); });
        });

        function playFrame(frame) {
          var video = videoOf(frame);
          if (!video || !video.getAttribute('src') || !video.paused) return;
          video.muted = true;
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        }

        function sync() {
          frames.forEach(function (frame) {
            var video = videoOf(frame);
            if (!video) return;
            var pinIndex = pinned.indexOf(frame);
            var nearIndex = near.indexOf(frame);
            var shouldPlay = pinIndex !== -1 || (nearIndex !== -1 && nearIndex < allowPlaying);
            if (shouldPlay) playFrame(frame);
            else if (!video.paused) video.pause();
          });
        }

        if (!('IntersectionObserver' in window)) {
          frames.forEach(function (frame) {
            var video = videoOf(frame);
            if (video && video.dataset.src) video.src = video.dataset.src;
            tell(frame);
          });
          return;
        }

        var ratios = {};
        var nearObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            var frame = entry.target;
            ratios[frames.indexOf(frame)] = entry.isIntersecting ? entry.intersectionRatio : 0;
            if (entry.isIntersecting) {
              request(frame);
              if (entry.intersectionRatio >= 0.35) tellSoon(frame);
            }
          });
          near = frames.map(function (frame, i) {
            return { frame: frame, ratio: ratios[i] || 0 };
          }).filter(function (row) { return row.ratio > 0; })
            .sort(function (a, b) { return b.ratio - a.ratio; })
            .map(function (row) { return row.frame; });
          sync();
        }, { threshold: [0, 0.1, 0.35, 0.6, 1], rootMargin: '200px 300px' });

        var farObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) unload(entry.target);
          });
        }, { rootMargin: '800px 900px' });

        frames.forEach(function (frame) {
          nearObserver.observe(frame);
          farObserver.observe(frame);
        });

        frames.forEach(function (frame) {
          frame.addEventListener('click', function () {
            var video = videoOf(frame);
            if (!video) return;
            if (pinned.indexOf(frame) === -1) pinned.push(frame);
            if (!video.getAttribute('src')) { request(frame); return; }
            if (video.paused) { playFrame(frame); tellSoon(frame); }
            else { pinned.splice(pinned.indexOf(frame), 1); video.pause(); }
          });
        });

        document.addEventListener('visibilitychange', function () {
          if (document.hidden) {
            frames.forEach(function (frame) {
              var video = videoOf(frame);
              if (video && !video.paused) video.pause();
            });
          } else {
            sync();
          }
        });
      })();

      /* ---------- 9. Venue directions ---------- */
      (function directions() {
        var button = $('directions');
        var plane = $('plane');
        if (!button || !venue.googleMapsUrl) return;

        button.addEventListener('click', function () {
          if (plane) {
            plane.hidden = false;
            var svg = plane.firstElementChild;
            plane.replaceChild(svg.cloneNode(true), svg);
          }
          setTimeout(function () {
            window.open(venue.googleMapsUrl, '_blank', 'noopener,noreferrer');
          }, 900);
          setTimeout(function () { if (plane) plane.hidden = true; }, 2600);
        });
      })();

      /* ---------- 10. RSVP ---------- */
      (function rsvpBehaviour() {
        var section = $('rsvp');
        if (!section) return;

        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            if (entries[0] && entries[0].isIntersecting) {
              section.classList.add('is-visible');
              io.disconnect();
            }
          }, { threshold: 0.15 });
          io.observe(section);
        } else {
          section.classList.add('is-visible');
        }

        var form = $('rsvp-form');
        var thanks = $('rsvp-thanks');
        var regrets = $('rsvp-regrets');
        var regretsName = $('rsvp-regrets-name');
        var guestsField = $('rsvp-guests-field');
        var send = $('rsvp-send');
        var sendLabel = $('rsvp-send-label');
        if (!form) return;

        var picks = form.querySelectorAll('[data-choice] .rsvp__pick');
        function attending() { return picks[0].getAttribute('aria-pressed') === 'true'; }

        picks.forEach(function (pick) {
          pick.addEventListener('click', function () {
            picks.forEach(function (other) { other.setAttribute('aria-pressed', String(other === pick)); });
            guestsField.hidden = picks[0] !== pick;
            sendLabel.textContent = attending() ? (rsvp.sendLabel || 'Send RSVP') : (rsvp.sendRegretsLabel || 'Send my regrets');
          });
        });

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var yes = attending();
          var payload = {
            fullName: form.fullName.value.trim(),
            phoneNumber: form.phoneNumber.value,
            attendingStatus: (yes ? picks[0] : picks[1]).textContent.trim(),
            numberOfGuests: yes ? Number(form.numberOfGuests.value) : 0,
            message: form.message.value,
            timestamp: new Date().toLocaleString()
          };

          send.disabled = true;
          sendLabel.textContent = yes ? 'Sending...' : 'Sending your note...';
          /* Wire a real endpoint here — e.g. fetch('/api/rsvp', {method:'POST', body: JSON.stringify(payload)}) */
          console.info('RSVP (sample — not sent anywhere):', payload);

          setTimeout(function () {
            if (!yes && regretsName) {
              regretsName.textContent = payload.fullName.split(/\s+/)[0] || 'friend';
            }
            form.fullName.value = '';
            form.phoneNumber.value = '';
            form.message.value = '';
            form.hidden = true;

            var target = yes ? thanks : regrets;
            target.hidden = false;
            target.focus();
            send.disabled = false;
            sendLabel.textContent = yes ? (rsvp.sendLabel || 'Send RSVP') : (rsvp.sendRegretsLabel || 'Send my regrets');
          }, 600);
        });

        function reset() {
          thanks.hidden = true;
          regrets.hidden = true;
          form.hidden = false;
          form.fullName.focus();
        }
        ['rsvp-again', 'rsvp-regrets-again'].forEach(function (id) {
          var button = $(id);
          if (button) button.addEventListener('click', reset);
        });
      })();

      /* ---------- 11. Floral wind ---------- */
      var floralObserverAllowed = !lite && !reduceMotion;
      if (invite && floralObserverAllowed && 'IntersectionObserver' in window) {
        var floralOnScreen = false;
        function paintFloral() {
          invite.classList.toggle('has-floral-motion', floralOnScreen && !document.hidden);
        }
        var floralIO = new IntersectionObserver(function (entries) {
          floralOnScreen = entries[0] && entries[0].isIntersecting;
          paintFloral();
        }, { threshold: 0.05 });
        floralIO.observe(invite);
        document.addEventListener('visibilitychange', paintFloral);
      }

      /* ---------- 12. Scroll hint fades away ---------- */
      var scrollHint = $('invite-scroll');
      if (scrollHint) {
        window.addEventListener('scroll', function hide() {
          if (window.scrollY <= 0x50) return;
          scrollHint.classList.remove('is-visible');
          window.removeEventListener('scroll', hide);
        }, { passive: true });
      }
    }
  }
})();
