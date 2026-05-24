(function(){
  // Nav scroll
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40), {passive:true});

  // Burger
  const burger = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  burger.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  mobileNav.querySelectorAll('.mn-link').forEach(l => l.addEventListener('click', () => {
    mobileNav.classList.remove('open'); burger.classList.remove('open');
  }));

  // Smooth scroll with nav offset
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
      window.scrollTo({top: t.getBoundingClientRect().top + window.scrollY - offset, behavior:'smooth'});
    });
  });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const d = parseInt(e.target.dataset.delay || 0);
        setTimeout(() => e.target.classList.add('in'), d);
        io.unobserve(e.target);
      }
    });
  }, {threshold: 0.1, rootMargin: '0px 0px -30px 0px'});
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Counters
  function counter(el, target, dur=1600) {
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round((1 - Math.pow(1-p, 3)) * target).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const cio = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      document.querySelectorAll('.hstat-n').forEach(el => counter(el, +el.dataset.target));
      cio.disconnect();
    }
  }, {threshold: 0.5});
  const sb = document.querySelector('.hero-stats');
  if (sb) cio.observe(sb);

  // Hero parallax
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight)
      heroImg.style.transform = `translateY(${window.scrollY * 0.2}px)`;
  }, {passive:true});

  // Form
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ids = ['fname','lname','email','phone','message'];
      const fields = ids.map(id => document.getElementById(id));
      let valid = true;
      fields.forEach(f => { f.style.borderColor = ''; if (!f.value.trim()) { f.style.borderColor = '#ff6b6b'; valid = false; } });
      const em = document.getElementById('email');
      if (em && em.value && !em.value.includes('@')) { em.style.borderColor = '#ff6b6b'; valid = false; }
      const err = document.getElementById('formErr');
      if (!valid) { err.classList.add('show'); setTimeout(() => err.classList.remove('show'), 4000); return; }
      const btn = form.querySelector('button[type=submit]');
      btn.textContent = 'Sending…'; btn.disabled = true;
      setTimeout(() => {
        form.reset(); fields.forEach(f => f.style.borderColor = '');
        btn.textContent = 'Send Message ◆'; btn.disabled = false;
        const ok = document.getElementById('formOk');
        ok.classList.add('show'); setTimeout(() => ok.classList.remove('show'), 6000);
      }, 1200);
    });
    form.querySelectorAll('input,textarea').forEach(el => el.addEventListener('input', () => el.style.borderColor = ''));
  }
})();

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ── BOOKING WIDGET ── */
  const availability = {
    0: [], 1: ['9:00 AM','10:00 AM','11:00 AM','2:00 PM','3:00 PM','4:00 PM'],
    2: ['8:00 AM','9:00 AM','11:00 AM','1:00 PM','3:00 PM'],
    3: ['10:00 AM','11:00 AM','2:00 PM','4:00 PM','5:00 PM'],
    4: ['8:00 AM','9:00 AM','10:00 AM','1:00 PM','3:00 PM'],
    5: ['9:00 AM','10:00 AM','11:00 AM','2:00 PM'], 6: ['9:00 AM','10:00 AM']
  };

  let bookState = { service: null, date: null, time: null, calYear: null, calMonth: null };

  const bookStep1 = document.getElementById('bookStep1');
  const bookStep2 = document.getElementById('bookStep2');
  const bookStep3 = document.getElementById('bookStep3');
  const bookConfirm = document.getElementById('bookConfirm');

  if (bookStep1) {
    const today = new Date();
    bookState.calYear = today.getFullYear();
    bookState.calMonth = today.getMonth();

    // Service picker
    document.querySelectorAll('.svc-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.svc-pick').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        bookState.service = btn.dataset.svc;
        document.getElementById('toStep2').disabled = false;
      });
    });

    document.getElementById('toStep2').addEventListener('click', () => goBookStep(2));
    document.getElementById('backToStep1').addEventListener('click', () => goBookStep(1));
    document.getElementById('toStep3').addEventListener('click', () => {
      if (!bookState.date || !bookState.time) return;
      document.getElementById('bookingSummary').textContent =
        `${bookState.service}  ·  ${bookState.date}  ·  ${bookState.time}`;
      goBookStep(3);
    });
    document.getElementById('backToStep2').addEventListener('click', () => goBookStep(2));

    // Calendar
    renderCal();
    document.getElementById('calPrev').addEventListener('click', () => {
      bookState.calMonth--; if (bookState.calMonth < 0) { bookState.calMonth = 11; bookState.calYear--; }
      renderCal();
    });
    document.getElementById('calNext').addEventListener('click', () => {
      bookState.calMonth++; if (bookState.calMonth > 11) { bookState.calMonth = 0; bookState.calYear++; }
      renderCal();
    });

    // Booking form
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
      bookingForm.addEventListener('submit', e => {
        e.preventDefault();
        const fields = ['bfname','blname','bemail','bphone'].map(id => document.getElementById(id));
        let valid = true;
        fields.forEach(f => { f.style.borderColor = ''; if (!f.value.trim()) { f.style.borderColor='#ff6b6b'; valid=false; } });
        if (!valid) return;
        const details = document.getElementById('confirmDetails');
        const fn = document.getElementById('bfname').value;
        const ln = document.getElementById('blname').value;
        details.innerHTML = `<strong>Patient:</strong> ${fn} ${ln}<br><strong>Service:</strong> ${bookState.service}<br><strong>Date:</strong> ${bookState.date}<br><strong>Time:</strong> ${bookState.time}`;
        goBookStep('confirm');
      });
    }
  }

  function goBookStep(step) {
    [bookStep1, bookStep2, bookStep3, bookConfirm].forEach(el => { if (el) el.classList.add('hidden'); });
    const steps = { 1: bookStep1, 2: bookStep2, 3: bookStep3, confirm: bookConfirm };
    if (steps[step]) steps[step].classList.remove('hidden');
    ['bpStep1','bpStep2','bpStep3'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('active','done');
      if (i + 1 === step) el.classList.add('active');
      else if (i + 1 < step) el.classList.add('done');
    });
    window.scrollTo({ top: document.querySelector('.booking-section')?.offsetTop - 80 || 0, behavior: 'smooth' });
  }

  function renderCal() {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    document.getElementById('calMonth').textContent = `${months[bookState.calMonth]} ${bookState.calYear}`;
    const grid = document.getElementById('calGrid');
    grid.innerHTML = '';
    ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => {
      const el = document.createElement('div'); el.className = 'cal-day-name'; el.textContent = d; grid.appendChild(el);
    });
    const first = new Date(bookState.calYear, bookState.calMonth, 1).getDay();
    const days = new Date(bookState.calYear, bookState.calMonth + 1, 0).getDate();
    const today = new Date(); today.setHours(0,0,0,0);
    for (let i = 0; i < first; i++) { const el = document.createElement('div'); el.className = 'cal-day empty'; grid.appendChild(el); }
    for (let d = 1; d <= days; d++) {
      const el = document.createElement('div');
      const thisDate = new Date(bookState.calYear, bookState.calMonth, d);
      const dow = thisDate.getDay();
      const isPast = thisDate < today;
      const hasSlots = availability[dow] && availability[dow].length > 0;
      el.className = 'cal-day' + (isPast || !hasSlots ? ' past' : ' available');
      el.textContent = d;
      const dateStr = thisDate.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
      if (!isPast && hasSlots) {
        el.addEventListener('click', () => {
          document.querySelectorAll('.cal-day.selected').forEach(x => x.classList.remove('selected'));
          el.classList.add('selected');
          bookState.date = dateStr; bookState.time = null;
          document.getElementById('selectedDateLabel').textContent = `— ${dateStr}`;
          document.getElementById('toStep3').disabled = true;
          renderTimeSlots(availability[dow]);
        });
      }
      grid.appendChild(el);
    }
  }

  function renderTimeSlots(slots) {
    const container = document.getElementById('timeSlots');
    container.innerHTML = '';
    slots.forEach(t => {
      const btn = document.createElement('button');
      btn.className = 'time-slot'; btn.textContent = t;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.time-slot.selected').forEach(x => x.classList.remove('selected'));
        btn.classList.add('selected');
        bookState.time = t;
        document.getElementById('toStep3').disabled = false;
      });
      container.appendChild(btn);
    });
  }

  /* ── INTAKE MULTI-STEP ── */
  const intakeStep1 = document.getElementById('intakeStep1');
  const intakeStep2 = document.getElementById('intakeStep2');
  const intakeStep3 = document.getElementById('intakeStep3');

  function goIntakeStep(step) {
    [intakeStep1, intakeStep2, intakeStep3].forEach(el => { if(el) el.classList.add('hidden'); });
    const steps = { 1: intakeStep1, 2: intakeStep2, 3: intakeStep3 };
    if (steps[step]) steps[step].classList.remove('hidden');
    ['ipStep1','ipStep2','ipStep3'].forEach((id, i) => {
      const el = document.getElementById(id); if (!el) return;
      el.classList.remove('active','done');
      if (i + 1 === step) el.classList.add('active');
      else if (i + 1 < step) el.classList.add('done');
    });
  }

  if (document.getElementById('intakeTo2')) {
    document.getElementById('intakeTo2').addEventListener('click', () => goIntakeStep(2));
    document.getElementById('intakeBack1').addEventListener('click', () => goIntakeStep(1));
    document.getElementById('intakeTo3').addEventListener('click', () => goIntakeStep(3));
    document.getElementById('intakeBack2').addEventListener('click', () => goIntakeStep(2));
    document.getElementById('intakeSubmit').addEventListener('click', () => {
      const ok = document.getElementById('intakeOk');
      ok.style.display = 'block';
      document.getElementById('intakeSubmit').disabled = true;
      document.getElementById('intakeSubmit').textContent = 'Submitted ✓';
    });
  }

  /* ── RESOURCE FILTER ── */
  document.querySelectorAll('.rf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.rf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.rcard').forEach(card => {
        const cat = card.dataset.category;
        card.classList.toggle('hidden', filter !== 'all' && cat !== filter);
      });
    });
  });
