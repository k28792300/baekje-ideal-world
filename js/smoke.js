/* ==========================================
   Canvas Smoke & Fog Particle Engine Module
   - 백제금동대향로 향 연기 및 안개 파티클 애니메이션
   ========================================== */

export class SmokeEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 45;
    this.intensity = 1.0;
    this.isActive = true;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.createParticles();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(this.resetParticle({}));
    }
  }

  resetParticle(p) {
    p.x = this.width * (0.4 + Math.random() * 0.2); // Center focused
    p.y = this.height * (0.4 + Math.random() * 0.5);
    p.radius = 40 + Math.random() * 90;
    p.vx = (Math.random() - 0.5) * 0.4 * this.intensity;
    p.vy = -(0.4 + Math.random() * 0.8) * this.intensity;
    p.alpha = 0.01 + Math.random() * 0.08 * this.intensity;
    p.maxAlpha = p.alpha;
    p.life = 0;
    p.maxLife = 200 + Math.random() * 300;
    return p;
  }

  setIntensity(multiplier) {
    this.intensity = multiplier;
    this.particles.forEach(p => {
      p.vy = -(0.5 + Math.random() * 1.2) * multiplier;
      p.alpha = Math.min(0.25, p.maxAlpha * multiplier);
    });
  }

  animate() {
    if (!this.isActive) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      p.radius += 0.15 * this.intensity;

      // Fade in and out
      if (p.life < p.maxLife * 0.2) {
        p.alpha = (p.life / (p.maxLife * 0.2)) * p.maxAlpha * this.intensity;
      } else if (p.life > p.maxLife * 0.7) {
        p.alpha = (1 - (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3)) * p.maxAlpha * this.intensity;
      }

      if (p.life >= p.maxLife || p.y < -p.radius) {
        this.resetParticle(p);
      }

      // Draw smoke blob gradient
      const grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      grad.addColorStop(0, `rgba(230, 220, 200, ${Math.max(0, p.alpha)})`);
      grad.addColorStop(0.5, `rgba(200, 190, 175, ${Math.max(0, p.alpha * 0.5)})`);
      grad.addColorStop(1, 'rgba(200, 190, 175, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }

    requestAnimationFrame(() => this.animate());
  }
}
