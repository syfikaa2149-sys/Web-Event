(function () {
  'use strict';

  /* ---------- Helper aman untuk localStorage ---------- */
  function storageGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* abaikan jika penyimpanan diblokir */ }
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /* ---------- Loading animation ---------- */
  window.addEventListener('load', function () {
    setTimeout(function () {
      var pre = document.getElementById('preloader');
      if (pre) pre.classList.add('hide');
    }, 700);
  });

  /* ---------- Animate On Scroll ---------- */
  if (window.AOS) {
    AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true, offset: 70 });
  }

  /* ---------- Navbar berubah saat scroll + tombol ke atas ---------- */
  var nav = document.getElementById('mainNav');
  var toTop = document.getElementById('toTop');

  function onScrollUi() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }

  window.addEventListener('scroll', onScrollUi, { passive: true });
  onScrollUi();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Tutup menu mobile setelah link diklik
  var navMenu = document.getElementById('navMenu');
  document.querySelectorAll('#navMenu .nav-link, #navMenu .btn').forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu && navMenu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
      }
    });
  });

  /* ----------  Typing effect pada hero ---------- */
  var typedEl = document.getElementById('typed');
  var words = ['perusahaan', 'pameran', 'konser dan budaya', 'olahraga', 'sosial'];
  var wIndex = 0;
  var cIndex = 0;
  var deleting = false;

  function typeLoop() {
    if (!typedEl) return;
    var word = words[wIndex];
    typedEl.textContent = word.substring(0, cIndex);

    var delay = deleting ? 45 : 95;
    if (!deleting && cIndex === word.length) {
      deleting = true;
      delay = 1400;
    } else if (deleting && cIndex === 0) {
      deleting = false;
      wIndex = (wIndex + 1) % words.length;
      delay = 350;
    } else {
      cIndex += deleting ? -1 : 1;
    }
    setTimeout(typeLoop, delay);
  }
  typeLoop();

  /* ----------  Countdown timer ---------- */
  var cdBox = document.getElementById('countdownBox');
  if (cdBox) {
    var target = new Date(cdBox.getAttribute('data-target')).getTime();
    var dEl = document.getElementById('cdDays');
    var hEl = document.getElementById('cdHours');
    var mEl = document.getElementById('cdMinutes');
    var sEl = document.getElementById('cdSeconds');
    var doneEl = document.getElementById('cdDone');

    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function setNum(el, value) {
      if (el.textContent !== value) {
        el.textContent = value;
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      }
    }

    function updateCountdown() {
      var diff = target - Date.now();
      if (diff <= 0) {
        dEl.textContent = hEl.textContent = mEl.textContent = sEl.textContent = '00';
        if (doneEl) doneEl.classList.remove('d-none');
        clearInterval(cdTimer);
        return;
      }
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      var seconds = Math.floor((diff % 60000) / 1000);
      setNum(dEl, pad(days));
      setNum(hEl, pad(hours));
      setNum(mEl, pad(minutes));
      setNum(sEl, pad(seconds));
    }

    var cdTimer = setInterval(updateCountdown, 1000);
    updateCountdown();
  }

  /* ---------- Parallax pada elemen dekoratif hero ---------- */
  var parallaxEls = document.querySelectorAll('[data-speed]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function runParallax() {
    var y = window.scrollY || window.pageYOffset;
    parallaxEls.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-speed')) || 0;
      el.style.transform = 'translateY(' + (y * speed).toFixed(1) + 'px)';
    });
    ticking = false;
  }

  if (!reduceMotion && parallaxEls.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(runParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ----------  Filter kategori event & Load More ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var eventItems = document.querySelectorAll('.event-item');
  var btnLoadMore = document.getElementById('btnLoadMore');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      eventItems.forEach(function (item) {
        var match = filter === 'all' || item.getAttribute('data-category') === filter;
        if (match) {
          // Jika filter 'all', sembunyikan item dengan class extra-event jika belum di-expand
          if (filter === 'all' && item.classList.contains('extra-event') && btnLoadMore && btnLoadMore.style.display !== 'none') {
            item.classList.add('d-none');
          } else {
            item.classList.remove('d-none');
          }
        } else {
          item.classList.add('d-none');
        }
      });

      if (window.AOS) AOS.refresh();
    });
  });

  if (btnLoadMore) {
    btnLoadMore.addEventListener('click', function () {
      document.querySelectorAll('.extra-event').forEach(function (item) {
        item.classList.remove('d-none');
      });
      btnLoadMore.style.display = 'none';
      if (window.AOS) AOS.refresh();
      showToast('Event lainnya berhasil ditampilkan.');
    });
  }

  /* ----------  Modal detail event ---------- */
  var currentEvent = null;
  var modalEl = document.getElementById('eventModal');

  if (modalEl) {
    modalEl.addEventListener('show.bs.modal', function (e) {
      var trigger = e.relatedTarget;
      if (!trigger) return;
      var d = trigger.dataset;
      currentEvent = d;

      document.getElementById('modalTitle').innerHTML = d.title;
      document.getElementById('modalCategory').innerHTML = d.category;
      document.getElementById('modalDesc').textContent = d.desc;
      document.getElementById('modalDate').textContent = d.date;
      document.getElementById('modalTime').textContent = d.time;
      document.getElementById('modalVenue').textContent = d.venue;
      document.getElementById('modalPrice').textContent = d.price;

      var img = document.getElementById('modalImg');
      img.style.opacity = 1;
      img.src = d.img;
      img.alt = 'Foto ' + trigger.getAttribute('data-title');
      img.onerror = function () { img.style.opacity = 0; };
    });
  }

/* Pilih event di form, tutup modal, dan scroll saat tombol "Daftar event ini" diklik */
  var btnModalRegister = document.getElementById('btnModalRegister');
  if (btnModalRegister) {
    btnModalRegister.addEventListener('click', function () {
      if (!currentEvent) return;
      
      var select = document.getElementById('rsvpEvent');
      var wanted = currentEvent.title.replace(/&amp;/g, '&');
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].text === wanted) {
          select.selectedIndex = i;
          break;
        }
      }

      // Tutup modal detail event terlebih dahulu
      var eventModalEl = document.getElementById('eventModal');
      var modalInstance = bootstrap.Modal.getInstance(eventModalEl);
      if (modalInstance) {
        modalInstance.hide();
      }

      // Setelah modal tertutup, lakukan scroll ke section daftar/form
      setTimeout(function() {
        var rsvpSection = document.getElementById('daftar');
        if (rsvpSection) {
          rsvpSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);

      showToast('Event dipilih: ' + wanted);
    });
  }

  /* ---------- 9. Simpan ke kalender (.ics) ---------- */
  function downloadIcs(title, start, end, location, description) {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Eventify//ID',
      'BEGIN:VEVENT',
      'UID:' + start + '-' + Math.random().toString(36).slice(2) + '@eventify.id',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'DTSTART:' + start,
      'DTEND:' + end,
      'SUMMARY:' + title,
      'LOCATION:' + location,
      'DESCRIPTION:' + description,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'eventify-event.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  var btnCalendar = document.getElementById('btnCalendar');
  if (btnCalendar) {
    btnCalendar.addEventListener('click', function () {
      if (!currentEvent) return;
      var title = currentEvent.title.replace(/&amp;/g, '&');
      downloadIcs(title, currentEvent.start, currentEvent.end, currentEvent.venue, currentEvent.desc);
      showToast('File kalender diunduh. Buka untuk menambahkannya.');
    });
  }

  /* ---------- 10. Form RSVP ---------- */
  var rsvpForm = document.getElementById('rsvpForm');

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!currentUser()) {
        openAuth('Daftar atau masuk dulu untuk memesan tiket.', 'rsvp', 'register');
        return;
      }

      var valid = true;
      rsvpForm.querySelectorAll('.form-control, .form-select').forEach(function (field) {
        if (!field.required && field.value.trim() === '') {
          field.classList.remove('is-invalid', 'is-valid');
          return;
        }
        var ok = field.checkValidity() && (!field.required || field.value.trim() !== '');
        field.classList.toggle('is-invalid', !ok);
        field.classList.toggle('is-valid', ok);
        if (!ok) valid = false;
      });

      if (!valid) return;

      var paymentEl = document.getElementById('rsvpPayment');

      var data = {
        nama: document.getElementById('rsvpName').value.trim(),
        email: document.getElementById('rsvpEmail').value.trim(),
        instansi: document.getElementById('rsvpOrg').value.trim(),
        event: document.getElementById('rsvpEvent').value,
        tamu: document.getElementById('rsvpGuests').value,
        kehadiran: rsvpForm.querySelector('input[name="rsvpAttend"]:checked').value,
        tiket: document.getElementById('rsvpTicket').value.trim(),
        pembayaran: paymentEl ? paymentEl.value : '-',
        catatan: document.getElementById('rsvpNote').value.trim(),
        waktu: new Date().toISOString()
      };

      var list = storageGet('eventifyRsvp', []);
      list.push(data);
      storageSet('eventifyRsvp', list);

      var newTicket = null;
      if (data.kehadiran === 'Hadir') {
        newTicket = createTicket(data.event, parseInt(data.tamu, 10), data.tiket);
      }
      showSuccessTicket(newTicket);
      document.getElementById('successText').textContent = 'Terima kasih, ' + data.nama +
        '. Pendaftaran untuk ' + data.event + ' (' + data.pembayaran + ') sudah kami catat.';
      bootstrap.Modal.getOrCreateInstance(document.getElementById('successModal')).show();
      if (data.kehadiran === 'Hadir') fireConfetti();
      rsvpForm.reset();
      prefillRsvp();
      rsvpForm.querySelectorAll('.is-valid, .is-invalid').forEach(function (f) {
        f.classList.remove('is-valid', 'is-invalid');
      });
    });
  }

  /* ----------  Ucapan & Doa ---------- */
  var wishForm = document.getElementById('wishForm');
  var wishList = document.getElementById('wishList');
  var wishError = document.getElementById('wishError');

  var seedWishes = [
    { nama: 'Tim Panitia Eventify', pesan: 'Terima kasih sudah datang. Semoga malamnya jadi kenangan yang menyenangkan.' },
    { nama: 'Nadia', pesan: 'Gala Night tahun lalu seru banget. Nggak sabar nunggu tahun ini!' },
    { nama: 'Bima', pesan: 'Semoga Fun Run 10K lancar dan cuacanya cerah.' }
  ];

  function renderWishes() {
    var saved = storageGet('eventifyWishes', []);
    var all = saved.slice().reverse().concat(seedWishes);
    wishList.innerHTML = all.map(function (w) {
      return '<div class="wish-item"><strong>' + escapeHtml(w.nama) + '</strong><p>' +
        escapeHtml(w.pesan) + '</p></div>';
    }).join('');
  }

  if (wishForm && wishList) {
    renderWishes();

    wishForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('wishName');
      var msgEl = document.getElementById('wishMsg');
      var nama = nameEl.value.trim();
      var pesan = msgEl.value.trim();

      if (!nama || !pesan) {
        wishError.classList.add('show');
        return;
      }
      wishError.classList.remove('show');

      var saved = storageGet('eventifyWishes', []);
      saved.push({ nama: nama, pesan: pesan });
      storageSet('eventifyWishes', saved);

      wishForm.reset();
      renderWishes();
      wishList.scrollTop = 0;
    });
  }

  /* ---------- Interaktif & Modals ---------- */
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function showToast(message) {
    var el = document.getElementById('appToast');
    if (!el) return;
    document.getElementById('toastMsg').textContent = message;
    bootstrap.Toast.getOrCreateInstance(el, { delay: 2800 }).show();
  }

  function fireConfetti() {
    if (typeof confetti !== 'function' || reduceMotion) return;
    var colors = ['#D4AF37', '#FFFFFF', '#F3E5AB'];
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors: colors, zIndex: 2000 });
    setTimeout(function () {
      confetti({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: colors, zIndex: 2000 });
      confetti({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: colors, zIndex: 2000 });
    }, 250);
  }

  var progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    if (!progressBar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  var glow = document.getElementById('cursorGlow');
  if (glow && canHover && !reduceMotion) {
    var gx = 0, gy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      glow.classList.add('on');
    });
    (function glowLoop() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate3d(' + (gx - 200) + 'px,' + (gy - 200) + 'px,0)';
      requestAnimationFrame(glowLoop);
    })();
  }

  var canvas = document.getElementById('heroParticles');
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var particles = [];
    var heroVisible = true;

    function sizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      var count = rect.width < 600 ? 24 : 55;
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.6 + 0.5,
          vy: Math.random() * 0.35 + 0.12,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function drawParticles(time) {
      if (heroVisible) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(function (p) {
          p.y -= p.vy;
          if (p.y < -5) {
            p.y = canvas.height + 5;
            p.x = Math.random() * canvas.width;
          }
          var alpha = 0.25 + 0.45 * Math.abs(Math.sin(time / 1200 + p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(212,175,55,' + alpha.toFixed(2) + ')';
          ctx.fill();
        });
      }
      requestAnimationFrame(drawParticles);
    }

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
      }).observe(canvas.parentElement);
    }
    requestAnimationFrame(drawParticles);
  }

  if (!reduceMotion) {
    document.querySelectorAll('.btn-gold').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var rect = btn.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        var dot = document.createElement('span');
        dot.className = 'ripple';
        dot.style.width = dot.style.height = size + 'px';
        dot.style.left = (e.clientX - rect.left - size / 2) + 'px';
        dot.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(dot);
        setTimeout(function () { dot.remove(); }, 600);
      });
    });
  }

  if (canHover && !reduceMotion) {
    document.querySelectorAll('.event-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.classList.add('is-tilt');
        card.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' +
          (-y * 8).toFixed(2) + 'deg) translateY(-8px)';
      });
      card.addEventListener('mouseleave', function () {
        card.classList.remove('is-tilt');
        card.style.transform = '';
      });
    });
  }

  var bookmarks = storageGet('eventifyBookmarks', []);
  document.querySelectorAll('.event-item').forEach(function (item) {
    var title = item.querySelector('.event-name').textContent.trim();
    var holder = item.querySelector('.event-img');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bookmark-btn';

    function paint() {
      var active = bookmarks.indexOf(title) > -1;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', (active ? 'Hapus dari favorit: ' : 'Simpan ke favorit: ') + title);
      btn.innerHTML = '<i class="bi ' + (active ? 'bi-heart-fill' : 'bi-heart') + '"></i>';
    }

    btn.addEventListener('click', function () {
      var idx = bookmarks.indexOf(title);
      if (idx > -1) {
        bookmarks.splice(idx, 1);
        showToast('Dihapus dari favorit: ' + title);
      } else {
        bookmarks.push(title);
        showToast('Disimpan ke favorit: ' + title);
      }
      storageSet('eventifyBookmarks', bookmarks);
      paint();
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
    });

    paint();
    holder.appendChild(btn);
  });

  function animateStat(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) {
      el.textContent = end.toLocaleString('id-ID') + suffix;
      return;
    }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1600, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased).toLocaleString('id-ID') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var statEls = document.querySelectorAll('.stat-num');
  if ('IntersectionObserver' in window) {
    var statObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statEls.forEach(function (el) { statObserver.observe(el); });
  } else {
    statEls.forEach(animateStat);
  }

  var ticketModalEl = document.getElementById('ticketModal');
  var qty = 1;

  function formatRupiah(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  function currentTier() {
    return ticketModalEl.querySelector('input[name="tier"]:checked');
  }

  function updateTicket() {
    var price = parseInt(currentTier().getAttribute('data-price'), 10);
    document.getElementById('ticketQty').textContent = qty;
    document.getElementById('ticketTotal').textContent = formatRupiah(price * qty);
  }

  if (ticketModalEl) {
    ticketModalEl.querySelectorAll('input[name="tier"]').forEach(function (r) {
      r.addEventListener('change', updateTicket);
    });
    document.getElementById('qtyMinus').addEventListener('click', function () {
      if (qty > 1) { qty--; updateTicket(); }
    });
    document.getElementById('qtyPlus').addEventListener('click', function () {
      if (qty < 5) { qty++; updateTicket(); }
    });

    document.getElementById('btnTicketContinue').addEventListener('click', function () {
      var tier = currentTier();
      var price = parseInt(tier.getAttribute('data-price'), 10);
      var summary = tier.value + ' x' + qty + ' (' + formatRupiah(price * qty) + ')';

      ticketModalEl.addEventListener('hidden.bs.modal', function () {
        var select = document.getElementById('rsvpEvent');
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].text === 'Eventify Gala Night 2026') { select.selectedIndex = i; break; }
        }
        document.getElementById('rsvpGuests').value = qty;
        document.getElementById('rsvpTicket').value = summary;
        document.getElementById('daftar').scrollIntoView({ behavior: 'smooth' });
        showToast('Tiket dipilih: ' + summary);
      }, { once: true });

      bootstrap.Modal.getOrCreateInstance(ticketModalEl).hide();
    });
  }

  /* ---------- 22. Modal profil pembicara ---------- */
  var speakerModalEl = document.getElementById('speakerModal');
  if (speakerModalEl) {
    speakerModalEl.addEventListener('show.bs.modal', function (e) {
      var card = e.relatedTarget;
      if (!card) return;
      
      var avatarHolder = document.getElementById('speakerInitials');
      var imgSrc = card.querySelector('.speaker-img').getAttribute('src');
      var speakerName = card.querySelector('h3').textContent;
      
      avatarHolder.innerHTML = '<img src="' + imgSrc + '" alt="' + speakerName + '" class="speaker-img">';
      document.getElementById('speakerName').textContent = speakerName;
      document.getElementById('speakerRole').textContent = card.querySelector('.speaker-role').textContent;
      document.getElementById('speakerBio').textContent = card.getAttribute('data-more');
    });
  }

  /* ---------- Lightbox untuk Galeri ---------- */
  document.querySelectorAll('.gallery-card').forEach(function (card) {
    card.addEventListener('click', function () {
      var img = card.querySelector('img');
      var lightboxEl = document.getElementById('lightboxModal');
      if (lightboxEl && img) {
        document.getElementById('lightboxImg').src = img.src;
        document.getElementById('lightboxImg').alt = img.alt;
        document.getElementById('lightboxCaption').textContent = img.alt;
        bootstrap.Modal.getOrCreateInstance(lightboxEl).show();
      }
    });
  });

  document.querySelectorAll('.speaker-card').forEach(function (card) {
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  var lightboxEl = document.getElementById('lightboxModal');
  document.querySelectorAll('.gallery-carousel .carousel-item img').forEach(function (img) {
    img.classList.add('zoomable');
    img.addEventListener('click', function () {
      document.getElementById('lightboxImg').src = img.currentSrc || img.src;
      document.getElementById('lightboxImg').alt = img.alt;
      document.getElementById('lightboxCaption').textContent = img.alt;
      bootstrap.Modal.getOrCreateInstance(lightboxEl).show();
    });
  });

  var welcomeEl = document.getElementById('welcomeModal');
  if (welcomeEl) {
    var seen = false;
    try { seen = sessionStorage.getItem('eventifyWelcome') === '1'; } catch (err) { /* abaikan */ }

    if (!seen) {
      setTimeout(function () {
        if (document.querySelector('.modal.show')) return;
        bootstrap.Modal.getOrCreateInstance(welcomeEl).show();
        try { sessionStorage.setItem('eventifyWelcome', '1'); } catch (err) { /* abaikan */ }
      }, 6000);
    }

    document.getElementById('btnWelcomeTicket').addEventListener('click', function () {
      welcomeEl.addEventListener('hidden.bs.modal', function () {
        bootstrap.Modal.getOrCreateInstance(ticketModalEl).show();
      }, { once: true });
      bootstrap.Modal.getOrCreateInstance(welcomeEl).hide();
    });
  }

  /* ---------- Scrollspy ---------- */
  window.addEventListener('load', function () {
    var spy = bootstrap.ScrollSpy.getOrCreateInstance(document.body, {
      target: '#mainNav',
      smoothScroll: true
    });
    spy.refresh();
  });

  /* ---------- Akun, Auth, & Tiket ---------- */
  var USERS_KEY = 'eventifyUsers';
  var SESSION_KEY = 'eventifySession';
  var TICKETS_KEY = 'eventifyTickets';

  var authModalEl = document.getElementById('authModal');
  var accountModalEl = document.getElementById('accountModal');
  var successModalEl = document.getElementById('successModal');
  var authPending = null;
  var lastTicket = null;

  function currentUser() {
    var email = storageGet(SESSION_KEY, null);
    if (!email) return null;
    var users = storageGet(USERS_KEY, []);
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) return users[i];
    }
    return null;
  }

  function firstName(name) {
    return String(name).trim().split(' ')[0];
  }

  function hashPassword(email, password) {
    var text = 'eventify:' + email.toLowerCase() + ':' + password;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ('0' + b.toString(16)).slice(-2);
        }).join('');
      });
    }
    var h = 5381;
    for (var i = 0; i < text.length; i++) {
      h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    }
    return Promise.resolve('x' + (h >>> 0).toString(16));
  }

  function prefillRsvp() {
    var user = currentUser();
    if (!user) return;
    var nameEl = document.getElementById('rsvpName');
    var emailEl = document.getElementById('rsvpEmail');
    if (nameEl && !nameEl.value) nameEl.value = user.nama;
    if (emailEl && !emailEl.value) emailEl.value = user.email;
  }

  function updateAuthUi() {
    var user = currentUser();
    var btn = document.getElementById('navAuthBtn');
    if (btn) {
      if (user) {
        btn.innerHTML = '<i class="bi bi-person-circle"></i> ' + escapeHtml(firstName(user.nama));
        btn.setAttribute('aria-label', 'Buka akun saya');
      } else {
        btn.textContent = 'Daftar sekarang';
        btn.removeAttribute('aria-label');
      }
    }
    var note = document.getElementById('rsvpAuthNote');
    if (note) note.classList.toggle('d-none', !!user);
    prefillRsvp();
  }

  function resetAuthForms() {
    ['registerForm', 'loginForm'].forEach(function (id) {
      var form = document.getElementById(id);
      form.reset();
      form.querySelectorAll('.form-control').forEach(function (f) {
        f.classList.remove('is-invalid', 'is-valid');
      });
    });
    document.getElementById('registerError').classList.add('d-none');
    document.getElementById('loginError').classList.add('d-none');
  }

  function openAuth(notice, pending, tab) {
    authPending = pending || null;
    var noticeEl = document.getElementById('authNotice');
    if (notice) {
      noticeEl.textContent = notice;
      noticeEl.classList.remove('d-none');
    } else {
      noticeEl.classList.add('d-none');
    }
    bootstrap.Tab.getOrCreateInstance(document.getElementById(tab === 'login' ? 'tabLogin' : 'tabRegister')).show();
    bootstrap.Modal.getOrCreateInstance(authModalEl).show();
  }

  function finishAuth(message) {
    var action = authPending;
    authPending = null;
    updateAuthUi();
    authModalEl.addEventListener('hidden.bs.modal', function () {
      if (action === 'ticket') {
        bootstrap.Modal.getOrCreateInstance(ticketModalEl).show();
      } else if (action === 'rsvp') {
        showToast('Akunmu siap. Tekan Kirim pendaftaran untuk memesan tiket.');
      } else {
        showToast(message);
      }
    }, { once: true });
    bootstrap.Modal.getOrCreateInstance(authModalEl).hide();
  }

  function markField(el, ok) {
    el.classList.toggle('is-invalid', !ok);
    el.classList.toggle('is-valid', ok);
    return ok;
  }

  if (authModalEl) {
    authModalEl.addEventListener('hidden.bs.modal', function () {
      authPending = null;
      resetAuthForms();
    });

    document.getElementById('registerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('registerName');
      var emailEl = document.getElementById('registerEmail');
      var passEl = document.getElementById('registerPass');
      var pass2El = document.getElementById('registerPass2');
      var errEl = document.getElementById('registerError');

      var ok = true;
      ok = markField(nameEl, nameEl.value.trim().length >= 3) && ok;
      ok = markField(emailEl, emailEl.value.trim() !== '' && emailEl.checkValidity()) && ok;
      ok = markField(passEl, passEl.value.length >= 6) && ok;
      ok = markField(pass2El, pass2El.value !== '' && pass2El.value === passEl.value) && ok;
      if (!ok) return;

      var email = emailEl.value.trim().toLowerCase();
      var users = storageGet(USERS_KEY, []);
      var exists = users.some(function (u) { return u.email === email; });
      if (exists) {
        errEl.textContent = 'Email ini sudah terdaftar. Silakan masuk lewat tab Masuk.';
        errEl.classList.remove('d-none');
        return;
      }
      errEl.classList.add('d-none');

      var nama = nameEl.value.trim();
      hashPassword(email, passEl.value).then(function (hash) {
        users.push({ nama: nama, email: email, hash: hash, createdAt: new Date().toISOString() });
        storageSet(USERS_KEY, users);
        storageSet(SESSION_KEY, email);
        finishAuth('Akun dibuat. Selamat datang, ' + firstName(nama) + '.');
      });
    });

    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var emailEl = document.getElementById('loginEmail');
      var passEl = document.getElementById('loginPass');
      var errEl = document.getElementById('loginError');

      var ok = true;
      ok = markField(emailEl, emailEl.value.trim() !== '' && emailEl.checkValidity()) && ok;
      ok = markField(passEl, passPass.value !== '') && ok;
      if (!ok) return;

      var email = emailEl.value.trim().toLowerCase();
      var users = storageGet(USERS_KEY, []);
      var user = null;
      for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) { user = users[i]; break; }
      }

      hashPassword(email, passEl.value).then(function (hash) {
        if (!user || user.hash !== hash) {
          errEl.textContent = 'Email atau kata sandi salah.';
          errEl.classList.remove('d-none');
          return;
        }
        errEl.classList.add('d-none');
        storageSet(SESSION_KEY, email);
        finishAuth('Selamat datang kembali, ' + firstName(user.nama) + '.');
      });
    });
  }

  var navAuthBtn = document.getElementById('navAuthBtn');
  if (navAuthBtn) {
    navAuthBtn.addEventListener('click', function () {
      if (currentUser()) {
        bootstrap.Modal.getOrCreateInstance(accountModalEl).show();
      } else {
        openAuth(null, null, 'register');
      }
    });
  }

  var rsvpOpenAuth = document.getElementById('rsvpOpenAuth');
  if (rsvpOpenAuth) {
    rsvpOpenAuth.addEventListener('click', function () {
      openAuth('Daftar atau masuk dulu untuk memesan tiket.', null, 'register');
    });
  }

  if (ticketModalEl) {
    ticketModalEl.addEventListener('show.bs.modal', function (e) {
      if (!currentUser()) {
        e.preventDefault();
        openAuth('Daftar atau masuk dulu untuk memesan tiket.', 'ticket', 'register');
      }
    });
  }

  updateAuthUi();

  function qrPayload(t) {
    return 'EVENTIFY|' + t.id + '|' + t.event + '|' + t.tier + ' x' + t.qty;
  }

  function drawQr(container, text, size) {
    container.innerHTML = '';
    if (typeof QRCode === 'undefined') {
      container.innerHTML = '<span class="qr-fallback">QR belum bisa dimuat. Tunjukkan kode tiket di pintu masuk.</span>';
      return;
    }
    new QRCode(container, {
      text: text,
      width: size,
      height: size,
      colorDark: '#121212',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  function downloadQr(container, ticket) {
    var source = container.querySelector('canvas') || container.querySelector('img');
    if (!source) return;
    var size = source.naturalWidth || source.width || 180;
    var pad = 24;
    var out = document.createElement('canvas');
    out.width = out.height = size + pad * 2;
    var c = out.getContext('2d');
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, out.width, out.height);
    c.drawImage(source, pad, pad, size, size);
    var a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = 'tiket-eventify-' + ticket.id + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function eventPrice(eventName) {
    var buttons = document.querySelectorAll('.btn-detail');
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.title === eventName) return buttons[i].dataset.price;
    }
    return '';
  }

  function createTicket(eventName, qtyValue, ticketField) {
    var user = currentUser();
    if (!user) return null;

    var qtyNum = qtyValue > 0 ? qtyValue : 1;
    var tier = 'Umum';
    var priceText = '';

    if (eventName === 'Eventify Gala Night 2026') {
      tier = ticketField ? ticketField.split(' x')[0] : 'Regular';
      var radio = ticketModalEl.querySelector('input[name="tier"][value="' + tier + '"]');
      if (!radio) {
        radio = ticketModalEl.querySelector('input[name="tier"]');
        tier = radio.value;
      }
      priceText = 'Total ' + formatRupiah(parseInt(radio.getAttribute('data-price'), 10) * qtyNum);
    } else {
      var price = eventPrice(eventName);
      if (price) priceText = /donasi/i.test(price) ? price : price + ' per tiket';
    }

    var ticket = {
      id: 'EVT-' + (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).toUpperCase(),
      email: user.email,
      event: eventName,
      tier: tier,
      qty: qtyNum,
      priceText: priceText,
      createdAt: new Date().toISOString()
    };

    var all = storageGet(TICKETS_KEY, []);
    all.push(ticket);
    storageSet(TICKETS_KEY, all);
    return ticket;
  }

  function showSuccessTicket(ticket) {
    var wrap = document.getElementById('successTicket');
    lastTicket = ticket;
    if (!ticket) {
      wrap.classList.add('d-none');
      return;
    }
    wrap.classList.remove('d-none');
    drawQr(document.getElementById('successQr'), qrPayload(ticket), 180);
    document.getElementById('successCode').textContent = ticket.id;
    document.getElementById('successMeta').textContent = ticket.event + ' - ' + ticket.tier + ' x' + ticket.qty;
  }

  var btnDownloadQr = document.getElementById('btnDownloadQr');
  if (btnDownloadQr) {
    btnDownloadQr.addEventListener('click', function () {
      if (lastTicket) downloadQr(document.getElementById('successQr'), lastTicket);
    });
  }

  var btnViewTickets = document.getElementById('btnViewTickets');
  if (btnViewTickets) {
    btnViewTickets.addEventListener('click', function () {
      successModalEl.addEventListener('hidden.bs.modal', function () {
        bootstrap.Modal.getOrCreateInstance(accountModalEl).show();
      }, { once: true });
      bootstrap.Modal.getOrCreateInstance(successModalEl).hide();
    });
  }

function renderTickets() {
    var user = currentUser();
    var list = document.getElementById('ticketList');
    var bookmarkListEl = document.getElementById('accountBookmarksList');
    
    if (list) list.innerHTML = '';
    if (bookmarkListEl) bookmarkListEl.innerHTML = '';
    if (!user) return;

    document.getElementById('accountEmail').textContent = user.email;
    document.getElementById('accountHello').textContent = 'Halo, ' + user.nama +
      '. Kamu bisa memesan tiket lagi kapan saja dengan akun ini.';

    // Render daftar event favorit / disukai
    var savedBookmarks = storageGet('eventifyBookmarks', []);
    if (bookmarkListEl) {
      if (!savedBookmarks.length) {
        bookmarkListEl.innerHTML = '<p class="text-muted small">Belum ada event yang disukai. Klik ikon hati pada kartu event untuk menyimpan.</p>';
      } else {
        var bmHtml = '<div class="d-flex flex-wrap gap-2">';
        savedBookmarks.forEach(function (bmTitle) {
          bmHtml += '<span class="badge bg-secondary p-2"><i class="bi bi-heart-fill text-danger"></i> ' + escapeHtml(bmTitle) + '</span>';
        });
        bmHtml += '</div>';
        bookmarkListEl.innerHTML = bmHtml;
      }
    }

    var tickets = storageGet(TICKETS_KEY, []).filter(function (t) {
      return t.email === user.email;
    }).reverse();

    if (!tickets.length) {
      if (list) list.innerHTML = '<p class="empty-tickets">Belum ada tiket. Pilih event, daftar, dan QR tiketmu akan muncul di sini.</p>';
      return;
    }

    tickets.forEach(function (t) {
      var card = document.createElement('div');
      card.className = 'my-ticket';

      var info = document.createElement('div');
      info.className = 'my-ticket-info';
      var when = new Date(t.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
      info.innerHTML = '<h3>' + escapeHtml(t.event) + '</h3>' +
        '<p>' + escapeHtml(t.tier) + ' x' + escapeHtml(String(t.qty)) +
        (t.priceText ? ' - ' + escapeHtml(t.priceText) : '') + '</p>' +
        '<p class="my-ticket-date">Dipesan ' + escapeHtml(when) + '</p>' +
        '<code class="ticket-code">' + escapeHtml(t.id) + '</code>';

      var dl = document.createElement('button');
      dl.type = 'button';
      dl.className = 'btn btn-ghost btn-sm d-block mt-2';
      dl.innerHTML = '<i class="bi bi-download"></i> Unduh QR';
      info.appendChild(dl);

      var qr = document.createElement('div');
      qr.className = 'qr-box';

      card.appendChild(info);
      card.appendChild(qr);
      if (list) list.appendChild(card);

      drawQr(qr, qrPayload(t), 132);
      dl.addEventListener('click', function () { downloadQr(qr, t); });
    });
  }

  if (accountModalEl) {
    accountModalEl.addEventListener('show.bs.modal', renderTickets);

    document.getElementById('btnOrderMore').addEventListener('click', function () {
      accountModalEl.addEventListener('hidden.bs.modal', function () {
        bootstrap.Modal.getOrCreateInstance(ticketModalEl).show();
      }, { once: true });
      bootstrap.Modal.getOrCreateInstance(accountModalEl).hide();
    });

    document.getElementById('btnLogout').addEventListener('click', function () {
      try { localStorage.removeItem(SESSION_KEY); } catch (err) { /* abaikan */ }
      updateAuthUi();
      bootstrap.Modal.getOrCreateInstance(accountModalEl).hide();
      showToast('Kamu sudah keluar.');
    });
  }
})();