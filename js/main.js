/* ==========================================
   Main Application Entry Script
   ========================================== */

import { SmokeEngine } from './smoke.js';
import { HotspotManager } from './hotspots.js';
import { AudioEngine } from './audio.js';
import { ScrollEngine } from './scroll.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Load Exhibition Data
  let exhibitionData = null;
  try {
    const res = await fetch('./data/exhibition.json');
    exhibitionData = await res.json();
  } catch (e) {
    console.error('Failed to load exhibition data:', e);
  }

  // Initialize Canvas Smoke
  const smokeEngine = new SmokeEngine('smoke-canvas');

  // Initialize Sound Engine
  const audioEngine = new AudioEngine();

  // Setup Sound Button Toggle
  const soundBtn = document.getElementById('sound-toggle-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const isPlaying = audioEngine.toggleMute();
      soundBtn.classList.toggle('active', isPlaying);
      soundBtn.querySelector('.btn-label').textContent = isPlaying ? '사운드 ON' : '사운드 OFF';
    });
  }

  // Setup Navigation Dots & TOC Modal
  const navTrackerContainer = document.getElementById('nav-tracker');
  const tocListContainer = document.getElementById('toc-list');
  const tocModal = document.getElementById('toc-modal');
  const tocToggleBtn = document.getElementById('toc-toggle-btn');
  const tocCloseBtn = document.getElementById('toc-close-btn');

  if (exhibitionData && exhibitionData.sections) {
    exhibitionData.sections.forEach((sec, idx) => {
      // 1. Render Side Dots
      if (navTrackerContainer) {
        const dot = document.createElement('div');
        dot.className = `nav-dot ${idx === 0 ? 'active' : ''}`;
        dot.setAttribute('data-index', idx);
        dot.innerHTML = `<span class="nav-tooltip">${sec.number}. ${sec.navTitle}</span>`;
        dot.addEventListener('click', () => scrollEngine.scrollToSection(idx));
        navTrackerContainer.appendChild(dot);
      }

      // 2. Render TOC Drawer List
      if (tocListContainer) {
        const li = document.createElement('li');
        li.className = 'toc-item';
        li.innerHTML = `<a href="#${sec.id}">${sec.number}. ${sec.navTitle}</a>`;
        li.querySelector('a').addEventListener('click', (e) => {
          e.preventDefault();
          scrollEngine.scrollToSection(idx);
          if (tocModal) tocModal.classList.remove('active');
        });
        tocListContainer.appendChild(li);
      }
    });
  }

  // Open/Close TOC Drawer
  if (tocToggleBtn && tocModal) {
    tocToggleBtn.addEventListener('click', () => tocModal.classList.add('active'));
  }
  if (tocCloseBtn && tocModal) {
    tocCloseBtn.addEventListener('click', () => tocModal.classList.remove('active'));
  }

  // Initialize Scroll Engine Observer
  const scrollEngine = new ScrollEngine((index, sectionId) => {
    // Update Side Nav Dots
    const dots = document.querySelectorAll('.nav-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === index);
    });

    // Smoke intensity adjust based on Section 10 (향)
    if (sectionId === 'sec-10') {
      smokeEngine.setIntensity(2.2);
    } else {
      smokeEngine.setIntensity(1.0);
    }
  });

  // Initialize Hotspots in Section 06 / 07 Explorer
  if (exhibitionData && exhibitionData.hotspots) {
    new HotspotManager('explorer-box', exhibitionData.hotspots);
  }

  // Section 08 Musician Sound Cards Trigger
  const musicianCards = document.querySelectorAll('.musician-card');
  musicianCards.forEach(card => {
    card.addEventListener('click', () => {
      const note = card.getAttribute('data-note');
      if (note) {
        audioEngine.playInstrumentNote(note);
        card.classList.add('playing');
        setTimeout(() => card.classList.remove('playing'), 1200);
      }
    });
  });

  // Section 10 '향 피우기' Incense Experience Button
  const incenseBtn = document.getElementById('incense-experience-btn');
  let isSmoking = false;
  if (incenseBtn) {
    incenseBtn.addEventListener('click', () => {
      isSmoking = !isSmoking;
      incenseBtn.classList.toggle('active', isSmoking);
      smokeEngine.setIntensity(isSmoking ? 3.5 : 1.0);
      incenseBtn.innerHTML = isSmoking 
        ? '<span>♨ 향이 그윽하게 피어오릅니다</span>' 
        : '<span>♨ 향 피우기 (Smoke Experience)</span>';
    });
  }
});
