
/* ==========================================
   HAMDHAN MUHAMMAD SHOLEH
   PREMIUM PERSONAL PORTFOLIO
   Main JavaScript
========================================== */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ==========================================
   1. WELCOME SCREEN
========================================== */

const welcome = $('#welcomeScreen');
const welcomeEnter = $('#welcomeEnter');

if (welcome && welcomeEnter) {
  document.body.classList.add('welcome-open');

  welcomeEnter.addEventListener('click', () => {
    welcome.classList.add('leaving');
    document.body.classList.remove('welcome-open');

    setTimeout(() => welcome.remove(), 650);
  });
}

/* ==========================================
   2. DARK / LIGHT MODE
========================================== */

const root = document.documentElement;
const themeBtn = $('#themeToggle');

function tampilkanTema() {
  if (!themeBtn) return;

  const gelap = root.getAttribute('data-bs-theme') === 'dark';

  themeBtn.textContent = gelap ? '☀︎' : '☾';
  themeBtn.setAttribute(
    'aria-label',
    gelap ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
  );
}

try {
  const savedTheme = localStorage.getItem('tema');

  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-bs-theme', savedTheme);
  }
} catch (e) {}

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next =
      root.getAttribute('data-bs-theme') === 'dark'
        ? 'light'
        : 'dark';

    root.setAttribute('data-bs-theme', next);

    try {
      localStorage.setItem('tema', next);
    } catch (e) {}

    tampilkanTema();
  });
}

tampilkanTema();

/* ==========================================
   3. PANEL BUKA / TUTUP
========================================== */

function setOpen(box, open) {
  if (!box) return;

  box.classList.toggle('open', open);

  const btn = $('.js-toggle', box);

  if (btn) {
    btn.setAttribute('aria-expanded', String(open));

    const lbl = $('.lbl', btn);

    if (lbl && btn.dataset.labelOpen) {
      lbl.textContent = open
        ? btn.dataset.labelOpen
        : btn.dataset.labelClosed;
    }
  }

  const fold = $(':scope > .fold', box);

  if (fold) {
    fold.toggleAttribute('inert', !open);
  }
}

$$('.foldable').forEach(box => setOpen(box, false));

document.addEventListener('click', e => {
  const btn = e.target.closest('.js-toggle');

  if (!btn) return;

  const box = btn.closest('.foldable');

  if (box) {
    setOpen(box, !box.classList.contains('open'));
  }
});

const panel = $$('.unit');

const openAll = $('#openAll');
const closeAll = $('#closeAll');

if (openAll) {
  openAll.addEventListener('click', () => {
    panel.forEach(u => setOpen(u, true));
  });
}

if (closeAll) {
  closeAll.addEventListener('click', () => {
    panel.forEach(u => setOpen(u, false));
  });
}

/* ==========================================
   4. NAVIGASI PANEL
========================================== */

function bukaPanel(id) {
  const u = document.getElementById(id);

  if (!u || !u.classList.contains('unit')) {
    return false;
  }

  setOpen(u, true);
  u.scrollIntoView({ block: 'start', behavior: 'smooth' });

  return true;
}

function tutupMenuHP() {
  const m = $('#menu');

  if (m && m.classList.contains('show') && window.bootstrap) {
    bootstrap.Collapse.getOrCreateInstance(m).hide();
  }
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');

  if (!a || a.getAttribute('href').length < 2) return;

  const id = a.getAttribute('href').slice(1);

  if (bukaPanel(id)) {
    e.preventDefault();

    history.replaceState(null, '', '#' + id);
    tutupMenuHP();
  }
});

window.addEventListener('load', () => {
  if (location.hash.length > 1) {
    bukaPanel(location.hash.slice(1));
  }
});

window.addEventListener('hashchange', () => {
  if (location.hash.length > 1) {
    bukaPanel(location.hash.slice(1));
  }
});

/* ==========================================
   5. FILTER PROJECT
========================================== */

const tombol = $$('.chip');
const proyek = $$('.project');

tombol.forEach(b => {
  b.addEventListener('click', () => {
    tombol.forEach(x => {
      x.classList.remove('active');
      x.setAttribute('aria-pressed', 'false');
    });

    b.classList.add('active');
    b.setAttribute('aria-pressed', 'true');

    proyek.forEach(p => {
      p.classList.toggle(
        'hide',
        b.dataset.filter !== 'all' &&
        p.dataset.category !== b.dataset.filter
      );
    });
  });
});

/* ==========================================
   6. MODAL SERTIFIKAT
========================================== */

const certModal = $('#certModal');

if (certModal) {
  certModal.addEventListener('show.bs.modal', e => {
    const d = e.relatedTarget?.dataset || {};

    const title = $('#certTitle');
    const img = $('#certImg');
    const detail = $('#certDetail');

    if (title) title.textContent = d.title || 'Sertifikat';

    if (img) {
      img.src = d.img || '';
      img.alt = d.title || 'Sertifikat';
    }

    if (detail) {
      detail.textContent = d.detail || '';
    }
  });
}

/* ==========================================
   7. FORM KONTAK
========================================== */

const form = $('#contactForm');
const fb = $('#formFeedback');

if (form && fb) {
  form.addEventListener('submit', async e => {
    e.preventDefault();

    fb.className = '';
    form.classList.add('tried');

    if (!form.checkValidity()) {
      fb.textContent =
        'Isi nama, email yang valid, dan pesan sebelum mengirim.';

      fb.classList.add('err');
      form.reportValidity();
      return;
    }

    const nama = form.nama.value.trim();
    const endpoint = form.dataset.endpoint;

    const tombolKirim = form.querySelector(
      'button[type="submit"]'
    );

    const teksAwal = tombolKirim?.textContent;

    const sukses = txt => {
      fb.textContent = txt;
      fb.classList.add('ok');

      form.reset();
      form.classList.remove('tried');

      konfeti();
    };

    if (!endpoint) {
      fb.textContent =
        `Terima kasih, ${nama}! Formulir belum terhubung ke layanan pengiriman pesan. Silakan gunakan email atau media sosial.`;

      fb.classList.add('err');
      return;
    }

    if (tombolKirim) {
      tombolKirim.disabled = true;
      tombolKirim.textContent = 'Mengirim...';
    }

    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json'
        }
      });

      const hasil = await r.json();

      if (
        !r.ok ||
        hasil.success === false ||
        hasil.success === 'false'
      ) {
        throw new Error(hasil.message || 'Gagal mengirim');
      }

      sukses(`Terima kasih, ${nama}! Pesan berhasil dikirim ke email Hamdhan.`);

    } catch (err) {
      fb.textContent =
        'Pesan belum terkirim. Periksa koneksi internet lalu coba lagi.';

      fb.classList.add('err');

    } finally {
      if (tombolKirim) {
        tombolKirim.disabled = false;
        tombolKirim.textContent = teksAwal;
      }
    }
  });
}

/* ==========================================
   8. NAVIGASI AKTIF SAAT SCROLL
========================================== */

const links = $$('.masthead .nav-link');

const secs = links
  .map(a => {
    const href = a.getAttribute('href');

    return href?.startsWith('#') ? $(href) : null;
  });

window.addEventListener('scroll', () => {
  let cur = -1;

  secs.forEach((s, i) => {
    if (s && s.getBoundingClientRect().top < innerHeight * 0.4) {
      cur = i;
    }
  });

  links.forEach((a, i) => {
    a.classList.toggle('active', i === cur);
  });
}, { passive: true });

/* ==========================================
   9. PROGRESS BAR SCROLL
========================================== */

const bar = $('#progress');

if (bar) {
  window.addEventListener('scroll', () => {
    const max = root.scrollHeight - innerHeight;

    bar.style.width =
      (max > 0 ? scrollY / max * 100 : 0) + '%';
  }, { passive: true });
}

/* ==========================================
   10. ANIMASI ANGKA STATISTIK
========================================== */

$$('[data-count-of]').forEach(el => {
  const n = $$(el.dataset.countOf).length;

  el.textContent = n;

  if (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window)
  ) return;

  el.textContent = 0;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      obs.disconnect();

      const t0 = performance.now();
      const dur = 900;

      function tick(t) {
        const p = Math.min((t - t0) / dur, 1);

        el.textContent = Math.round(
          n * (1 - Math.pow(1 - p, 3))
        );

        if (p < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  });

  observer.observe(el);
});

/* ==========================================
   11. EFEK MOUSE PADA HERO
========================================== */

const hero = $('#home');

if (hero) {
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;

    const r = hero.getBoundingClientRect();

    hero.style.setProperty('--mx', e.clientX - r.left + 'px');
    hero.style.setProperty('--my', e.clientY - r.top + 'px');
  });

  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--mx');
    hero.style.removeProperty('--my');
  });
}

/* ==========================================
   12. TERMINAL MINI
========================================== */

const out = $('#termOut');

if (out) {
  const kurang = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const baris = [
    '$ whoami',
    'hamdhan, siswa XI TJKT 1',
    '$ skill --list',
    'html css javascript bootstrap jaringan git',
    '$ status',
    'online, siap belajar'
  ];

  const fmt = (b, s) => {
    return b[0] === '$'
      ? '<span class="p">' + s + '</span>'
      : s;
  };

  let i = 0;
  let j = 0;

  function ketik() {
    const selesai = baris
      .slice(0, i)
      .map(b => fmt(b, b))
      .join('\n');

    if (i >= baris.length) {
      out.innerHTML = selesai + '\n<span class="caret"></span>';
      return;
    }

    out.innerHTML =
      (selesai ? selesai + '\n' : '') +
      fmt(baris[i], baris[i].slice(0, j)) +
      '<span class="caret"></span>';

    if (j < baris[i].length) {
      j++;
      setTimeout(ketik, kurang ? 0 : 38);
    } else {
      const prompt = baris[i][0] === '$';

      i++;
      j = 0;

      setTimeout(ketik, kurang ? 0 : prompt ? 250 : 450);
    }
  }

  ketik();
}

/* ==========================================
   13. ANIMASI PITA TEKNOLOGI
========================================== */

const track = $('.ticker .track');

if (track && !track.dataset.cloned) {
  track.innerHTML += track.innerHTML;
  track.dataset.cloned = 'true';
}

/* ==========================================
   14. EFEK 3D FOTO DAN SERTIFIKAT
========================================== */

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('.cert, .portrait img').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;

      const r = el.getBoundingClientRect();

      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;

      el.style.transform =
        `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

/* ==========================================
   15. TOMBOL KEMBALI KE ATAS
========================================== */

const toTop = $('#toTop');

if (toTop) {
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', scrollY > 700);
  }, { passive: true });

  toTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==========================================
   16. EFEK KONFETI
========================================== */

function konfeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const warna = [
    '#2f57ff',
    '#ff7a2f',
    '#13b98a',
    '#e5307f',
    '#fbbf24'
  ];

  const tombol = $('#contactForm button[type="submit"]');

  if (!tombol) return;

  const b = tombol.getBoundingClientRect();

  for (let k = 0; k < 40; k++) {
    const c = document.createElement('i');

    c.className = 'cf';

    c.style.cssText = `
      left:${b.left + b.width / 2}px;
      top:${b.top}px;
      background:${warna[k % warna.length]};
      --dx:${(Math.random() - .5) * 420}px;
      --dy:${-60 - Math.random() * 240}px;
      --rot:${Math.random() * 720}deg;
    `;

    document.body.appendChild(c);

    setTimeout(() => c.remove(), 1200);
  }
}

/* ==========================================
   17. CAHAYA WELCOME SCREEN MENGIKUTI MOUSE
========================================== */

const welcomeScreen = $('#welcomeScreen');

if (welcomeScreen) {
  welcomeScreen.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;

    const r = welcomeScreen.getBoundingClientRect();

    welcomeScreen.style.setProperty(
      '--mouse-x',
      `${e.clientX - r.left}px`
    );

    welcomeScreen.style.setProperty(
      '--mouse-y',
      `${e.clientY - r.top}px`
    );
  });

  welcomeScreen.addEventListener('pointerleave', () => {
    welcomeScreen.style.setProperty('--mouse-x', '50%');
    welcomeScreen.style.setProperty('--mouse-y', '50%');
  });
}

/* ==========================================
   18. INTERACTIVE SKILL SPOTLIGHT
========================================== */

(() => {
  const title = $('#spotlightTitle');
  const label = $('#spotlightLabel');
  const description = $('#spotlightDescription');
  const icon = $('#spotlightIcon');
  const count = $('#spotlightCount');
  const dots = $('#spotlightDots');
  const prev = $('#spotlightPrev');
  const next = $('#spotlightNext');
  const panel = $('.skill-spotlight');

  if (
    !title || !label || !description ||
    !icon || !count || !dots ||
    !prev || !next || !panel
  ) return;

  const items = [
    {
      icon: '</>',
      label: 'WEB DEVELOPMENT',
      title: 'HTML',
      description: 'Menyusun struktur dan isi halaman website menggunakan elemen HTML yang semantik dan rapi.'
    },
    {
      icon: '⌁',
      label: 'COMPUTER NETWORK',
      title: 'Konfigurasi Jaringan',
      description: 'Mempelajari pengalamatan IP, perangkat jaringan, dan pengaturan koneksi antarperangkat.'
    },
    {
      icon: 'MT',
      label: 'NETWORK ADMINISTRATION',
      title: 'MikroTik & Winbox',
      description: 'Mempelajari konfigurasi dasar router MikroTik melalui aplikasi Winbox.'
    },
    {
      icon: '#',
      label: 'WEB DEVELOPMENT',
      title: 'CSS',
      description: 'Mengatur tampilan, warna, jarak, dan tata letak website agar rapi serta responsif.'
    },
    {
      icon: 'JS',
      label: 'WEB DEVELOPMENT',
      title: 'JavaScript',
      description: 'Menambahkan interaksi, logika, dan fitur dinamis pada halaman website.'
    },
    {
      icon: 'B5',
      label: 'FRAMEWORK',
      title: 'Bootstrap 5',
      description: 'Menggunakan sistem grid dan komponen Bootstrap untuk membangun antarmuka responsif.'
    },
    {
      icon: 'GH',
      label: 'DEVELOPMENT TOOLS',
      title: 'Git & GitHub',
      description: 'Menyimpan kode, mengelola versi, dan membagikan proyek pengembangan.'
    }
  ];

  let index = 0;
  let timer = null;

  const reduced = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Buat titik navigasi
  items.forEach((item, i) => {
    const dot = document.createElement('button');

    dot.type = 'button';
    dot.setAttribute('aria-label', `Tampilkan ${item.title}`);

    dot.addEventListener('click', () => {
      index = i;
      render();
      restart();
    });

    dots.appendChild(dot);
  });

  // Tampilkan keahlian
  function render() {
    const item = items[index];

    icon.textContent = item.icon;
    label.textContent = item.label;
    title.textContent = item.title;
    description.textContent = item.description;

    count.textContent =
      `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;

    [...dots.children].forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-pressed', String(i === index));
    });

    const content = $('#spotlightContent');

    if (content) {
      content.style.animation = 'none';
      void content.offsetWidth;

      content.style.animation = reduced
        ? 'none'
        : 'spotlightEnter .35s ease';
    }
  }

  // Tự động đổi nội dung mỗi 5 giây
  function restart() {
    clearInterval(timer);

    if (!reduced && !document.hidden) {
      timer = setInterval(() => {
        index = (index + 1) % items.length;
        render();
      }, 5000);
    }
  }

  // Chuyển đổi thủ công
  function move(step) {
    index = (index + step + items.length) % items.length;

    render();
    restart();
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));

  // Tạm dừng khi kursor berada di panel
  panel.addEventListener('mouseenter', () => clearInterval(timer));
  panel.addEventListener('mouseleave', restart);

  panel.addEventListener('focusin', () => clearInterval(timer));

  panel.addEventListener('focusout', e => {
    if (!panel.contains(e.relatedTarget)) restart();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(timer);
    } else {
      restart();
    }
  });

  render();
  restart();
})();

console.log(
  '%c HAMDHAN PORTFOLIO ',
  'background:#6685ff;color:white;padding:10px;font-weight:bold;'
);

console.log('Website berhasil dimuat!');


/* Animate skill progress bars when the skill section becomes visible. */
document.addEventListener("DOMContentLoaded", () => {
  const skillLevels = document.querySelector(".skill-levels");
  if (!skillLevels) return;

  skillLevels.querySelectorAll(".skill-track span").forEach((bar) => {
    const value = Math.max(0, Math.min(100, Number(bar.dataset.level) || 0));
    bar.style.setProperty("--level", value + "%");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          skillLevels.classList.add("is-visible");
          observer.disconnect();
        }
      });
    }, { threshold: 0.2 });
    observer.observe(skillLevels);
  } else {
    skillLevels.classList.add("is-visible");
  }
});

/* ===== Interactive enhancements ===== */
document.addEventListener('DOMContentLoaded',()=>{
 const clock=document.getElementById('liveClock');const updateClock=()=>{if(!clock)return;const n=new Date();clock.textContent=n.toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short'})+' · '+n.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'});};updateClock();window.setInterval(updateClock,1000);
 const visitor=document.getElementById('visitorCount');if(visitor){try{const key='hamdhan-portfolio-visits';const count=Math.max(0,Number(localStorage.getItem(key))||0)+1;localStorage.setItem(key,String(count));visitor.textContent=count.toLocaleString('id-ID');visitor.title='Jumlah kunjungan yang tercatat di browser/perangkat ini';}catch(_){visitor.textContent='—';}}
 const backdrop=document.getElementById('quickNav'),search=document.getElementById('quickNavSearch'),close=document.getElementById('quickNavClose'),items=document.getElementById('quickNavItems');const open=()=>{if(backdrop){backdrop.hidden=false;search?.focus();}};const shut=()=>{if(backdrop)backdrop.hidden=true;};document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}if(e.key==='Escape')shut();});close?.addEventListener('click',shut);backdrop?.addEventListener('click',e=>{if(e.target===backdrop)shut();});search?.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();items?.querySelectorAll('a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));});items?.querySelectorAll('a').forEach(a=>a.addEventListener('click',shut));
 const glow=document.querySelector('.cursor-glow');if(glow&&matchMedia('(hover:hover) and (pointer:fine)').matches)document.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';},{passive:true});
 const targets=document.querySelectorAll('.unit,.hero .deck,.hero .collage,.skill-spotlight');if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}}),{threshold:.08});targets.forEach(el=>{el.classList.add('js-reveal');observer.observe(el);});}
});


/* ===== Efek ketik peran di hero ===== */
(() => {
  const el = document.getElementById('typedRole');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const roles = ['Pelajar TJKT', 'Pemula Web Developer', 'Penggemar Jaringan Komputer'];
  let r = 0, i = 0, del = false;
  const tick = () => {
    const word = roles[r];
    i += del ? -1 : 1;
    el.textContent = word.slice(0, i);
    let wait = del ? 40 : 75;
    if (!del && i === word.length) { del = true; wait = 1500; }
    else if (del && i === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 1200);
})();
