(() => {
  const modal = document.getElementById('screening-modal');
  const modalVideo = document.getElementById('modal-video');
  const modalTitle = document.getElementById('modal-title');
  const modalKicker = document.getElementById('modal-kicker');
  const modalDesc = document.getElementById('modal-desc');
  const modalFormat = document.getElementById('modal-format');
  const modalTools = document.getElementById('modal-tools');
  const modalRole = document.getElementById('modal-role');
  const modalTurnaround = document.getElementById('modal-turnaround');
  const modalClose = document.getElementById('modal-close');

  // 1. Open Cinema Lightbox Modal for any playable project
  function openScreening(trigger) {
    const src = trigger.dataset.video;
    if (!src) return;

    modalKicker.textContent = trigger.dataset.kicker || 'PROJECT PREVIEW';
    modalTitle.textContent = trigger.dataset.title || 'Project Preview';
    modalDesc.textContent = trigger.dataset.desc || '';
    modalFormat.textContent = trigger.dataset.format || 'MP4 · H.264';
    modalTools.textContent = trigger.dataset.tools || 'DaVinci Resolve';
    modalRole.textContent = trigger.dataset.role || 'Edit & Sound';
    modalTurnaround.textContent = trigger.dataset.turnaround || '24–48 hrs';

    modalVideo.src = src;
    modalVideo.poster = trigger.dataset.poster || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    modalVideo.play().catch(() => {
      // Autoplay with sound may require user click depending on browser state; controls remain visible.
    });
  }

  function closeScreening() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
  }

  document.querySelectorAll('[data-video]').forEach((el) => {
    el.addEventListener('click', () => openScreening(el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openScreening(el);
      }
    });
  });

  modalClose?.addEventListener('click', closeScreening);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeScreening();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeScreening();
    if (e.key === ' ' && document.activeElement !== modalVideo) {
      e.preventDefault();
      if (modalVideo.paused) modalVideo.play();
      else modalVideo.pause();
    }
  });

  // 2. Smooth muted hover preview on cards (desktop pointers)
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (!isTouch) {
    document.querySelectorAll('.media-box video').forEach((vid) => {
      const box = vid.closest('.media-box');
      if (!box) return;
      box.addEventListener('mouseenter', () => {
        vid.play().catch(() => {});
      });
      box.addEventListener('mouseleave', () => {
        vid.pause();
        vid.currentTime = 0;
      });
    });
  }

  // 3. Portfolio category filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');
  const reelsSection = document.getElementById('reels-group');
  const cinemaSection = document.getElementById('cinema-group');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      workCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.classList.toggle('hidden', !match);
      });

      if (reelsSection) {
        const visibleReels = reelsSection.querySelectorAll('.work-card:not(.hidden)').length;
        reelsSection.style.display = visibleReels > 0 ? '' : 'none';
      }
      if (cinemaSection) {
        const visibleCinema = cinemaSection.querySelectorAll('.work-card:not(.hidden)').length;
        cinemaSection.style.display = visibleCinema > 0 ? '' : 'none';
      }
    });
  });

  // 4. Live SMPTE Timecode HUD on Hero Monitor
  const tcEl = document.getElementById('hero-tc');
  const heroVid = document.getElementById('hero-video');
  if (tcEl && heroVid) {
    const updateTC = () => {
      const t = heroVid.currentTime || 0;
      const secs = Math.floor(t);
      const frames = Math.floor((t - secs) * 30);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      const ff = String(frames).padStart(2, '0');
      tcEl.textContent = `00:${mm}:${ss}:${ff}`;
      requestAnimationFrame(updateTC);
    };
    requestAnimationFrame(updateTC);
  }

  // 5. Copy portfolio URL or Upwork pitch snippet
  const copyLinkBtn = document.getElementById('copy-portfolio-url');
  const copyPitchBtn = document.getElementById('copy-upwork-pitch');
  const toastEl = document.getElementById('copy-toast');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    setTimeout(() => {
      if (toastEl.textContent === msg) toastEl.textContent = '';
    }, 3500);
  }

  copyLinkBtn?.addEventListener('click', async () => {
    const url = 'https://nizamps.github.io/studio/';
    try {
      await navigator.clipboard.writeText(url);
      showToast('Copied portfolio URL: ' + url);
    } catch {
      showToast('Portfolio URL: ' + url);
    }
  });

  copyPitchBtn?.addEventListener('click', async () => {
    const pitch = [
      'Short-Form Video Editor, DaVinci Resolve Specialist & Motion Technologist.',
      'I turn raw footage, streams, and concepts into high-retention 9:16 Reels, Shorts, and TikToks — with sharp hook pacing, custom stylized captions, sound design, and color grading.',
      'Portfolio & live playable showreel: https://nizamps.github.io/studio/',
      'Custom video engineering: ClipForge AI (browser NLE) & Faceless Studio (automated FFmpeg/AI pipeline).'
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(pitch);
      showToast('Copied Upwork profile summary & portfolio link to clipboard.');
    } catch {
      showToast('Copy failed — please copy manually from the page.');
    }
  });
})();
