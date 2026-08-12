/* ==========================================
   Scroll Engine & Section Navigation Observer
   ========================================== */

export class ScrollEngine {
  constructor(onSectionChange) {
    this.sections = Array.from(document.querySelectorAll('.exhibition-section'));
    this.onSectionChange = onSectionChange;
    this.currentSectionIndex = 0;

    this.initObserver();
  }

  initObserver() {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -20% 0px',
      threshold: 0.25
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = this.sections.indexOf(entry.target);
          if (index !== -1 && index !== this.currentSectionIndex) {
            this.currentSectionIndex = index;
            if (this.onSectionChange) {
              this.onSectionChange(index, entry.target.id);
            }
          }
        }
      });
    }, observerOptions);

    this.sections.forEach(sec => observer.observe(sec));
  }

  scrollToSection(index) {
    if (index >= 0 && index < this.sections.length) {
      this.sections[index].scrollIntoView({ behavior: 'smooth' });
    }
  }
}
