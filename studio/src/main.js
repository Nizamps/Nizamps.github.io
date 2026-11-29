import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { init3DStage } from './scene3d.js';

gsap.registerPlugin(ScrollTrigger);

(() => {
  // 1. Boot Three.js 3D WebGL Stage
  const stage3d = init3DStage();

  // 2. GSAP ScrollTrigger 3D Lighting & Depth Mood Choreography
  const sectionThemes = [
    { id: '#top', key: 0xff4d6d, rim: 0x00e5ff },
    { id: '#animated-videos', key: 0xf59e0b, rim: 0x00e5ff },
    { id: '#gta6-clipping', key: 0xff32a6, rim: 0x00e5ff },
    { id: '#full-form', key: 0x38bdf8, rim: 0x818cf8 },
    { id: '#proprietary', key: 0x00e5ff, rim: 0x22c55e },
    { id: '#services', key: 0xff4d6d, rim: 0xf59e0b }
  ];

  if (stage3d) {
    sectionThemes.forEach(({ id, key, rim }) => {
      const el = document.querySelector(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => stage3d.setSectionTheme(key, rim),
        onEnterBack: () => stage3d.setSectionTheme(key, rim)
      });
    });
  }

  // Subtle GSAP entrance for section cards (always resolves visible)
  gsap.utils.toArray('.section-head, .work-card, .code-card, .track-clip, .service-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 26, opacity: 0.25 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true
        }
      }
    );
  });

  // 3. Interactive 3D Card Tilt & Cursor Glare
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (!isTouch) {
    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 11;
        card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 4. Cinema Lightbox Modal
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

    modalVideo.play().catch(() => {});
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

  // 5. Smooth muted hover preview on video cards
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

  // 6. Copy Portfolio Link & Upwork Pitch Snippet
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
      showToast('Copied 3D portfolio URL: ' + url);
    } catch {
      showToast('Portfolio URL: ' + url);
    }
  });

  copyPitchBtn?.addEventListener('click', async () => {
    const pitch = [
      '3D Animated Shorts Editor, GTA 6 / Gaming Clipper & DaVinci Resolve Specialist.',
      'I produce high-retention 9:16 Stick3D animated explainers, gaming/stream clips with Vice City custom captions + human-natural voiceover, and full-form 16:9 narrative films.',
      'Interactive 3D Portfolio & Playable Showreel: https://nizamps.github.io/studio/'
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(pitch);
      showToast('Copied Upwork profile summary & 3D portfolio link to clipboard.');
    } catch {
      showToast('Copy failed — please copy manually.');
    }
  });
})();
