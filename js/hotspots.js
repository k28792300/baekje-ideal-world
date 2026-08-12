/* ==========================================
   Hotspot Explorer & Discovery Tracker Module
   ========================================== */

export class HotspotManager {
  constructor(containerId, hotspotsData) {
    this.container = document.getElementById(containerId);
    this.data = hotspotsData || [];
    this.discoveredSet = new Set();
    this.modalEl = null;

    if (this.container) {
      this.init();
    }
  }

  init() {
    this.createModal();
    this.renderHotspots();
    this.updateCounter();
  }

  createModal() {
    this.modalEl = document.createElement('div');
    this.modalEl.className = 'hotspot-modal';
    this.modalEl.id = 'hotspot-modal';
    this.modalEl.innerHTML = `
      <div class="modal-header">
        <span class="modal-category" id="modal-cat">카테고리</span>
        <button class="modal-close" id="modal-close-btn">&times;</button>
      </div>
      <h3 class="modal-title" id="modal-title">제목</h3>
      <p class="modal-desc" id="modal-desc">설명</p>
    `;
    this.container.appendChild(this.modalEl);

    this.modalEl.querySelector('#modal-close-btn').addEventListener('click', () => {
      this.hideModal();
    });
  }

  renderHotspots() {
    this.data.forEach(hs => {
      const pin = document.createElement('div');
      pin.className = 'hotspot-pin';
      pin.style.top = hs.top;
      pin.style.left = hs.left;
      pin.setAttribute('data-id', hs.id);
      pin.setAttribute('aria-label', hs.name);

      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openHotspot(hs, pin);
      });

      this.container.appendChild(pin);
    });
  }

  openHotspot(hs, pinEl) {
    this.discoveredSet.add(hs.id);
    pinEl.classList.add('discovered');

    const catEl = this.modalEl.querySelector('#modal-cat');
    const titleEl = this.modalEl.querySelector('#modal-title');
    const descEl = this.modalEl.querySelector('#modal-desc');

    if (catEl) catEl.textContent = hs.category;
    if (titleEl) titleEl.textContent = hs.name;
    if (descEl) descEl.textContent = hs.desc;

    this.modalEl.classList.add('active');
    this.updateCounter();
  }

  hideModal() {
    if (this.modalEl) {
      this.modalEl.classList.remove('active');
    }
  }

  updateCounter() {
    const counterEl = document.getElementById('discovery-count');
    if (counterEl) {
      counterEl.textContent = `${this.discoveredSet.size} / ${this.data.length}`;
    }
  }
}
