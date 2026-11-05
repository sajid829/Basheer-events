/**
 * Animated Flower Petals & Blossom Scene
 * Lightweight Canvas & JS particle engine.
 * Renders softly falling white jasmine and pearl petals over a navy-white backdrop.
 * Runs at 60fps on mobile without heavy video assets.
 */

(function () {
  'use strict';

  // Check user preference for reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  // Resize listener with debounce
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, 150);
  });

  // Petal particle configuration
  // Keep count moderate for butter-smooth mobile performance
  const PETAL_COUNT = window.innerWidth < 768 ? 26 : 42;
  const petals = [];

  // Elegant White Jasmine & Ice-Blue Pearl Color Palette
  const petalColors = [
    { r: 255, g: 255, b: 255, a: 0.90 }, // pure white jasmine
    { r: 242, g: 247, b: 255, a: 0.85 }, // soft ice-white
    { r: 225, g: 238, b: 252, a: 0.78 }, // pearl sapphire tint
    { r: 210, g: 228, b: 248, a: 0.72 }, // delicate frost blue
    { r: 255, g: 250, b: 240, a: 0.88 }  // ivory blossom
  ];

  class Petal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20 - Math.random() * 50;
      this.size = Math.random() * 9 + 8; // 8 to 17px
      this.speedY = Math.random() * 1.1 + 0.7; // Gentle falling speed
      this.speedX = Math.random() * 1.4 - 0.7; // Lateral breeze drift
      this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
      
      // 3D rotation & oscillation physics
      this.angle = Math.random() * Math.PI * 2;
      this.angularSpeed = (Math.random() - 0.5) * 0.025;
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = Math.random() * 0.018 + 0.01;
      this.flip = Math.random();
      this.flipSpeed = Math.random() * 0.025 + 0.01;
    }

    update() {
      this.y += this.speedY;
      this.swayAngle += this.swaySpeed;
      this.x += Math.sin(this.swayAngle) * 0.85 + this.speedX * 0.35;
      this.angle += this.angularSpeed;
      this.flip += this.flipSpeed;

      // Wrap around bottom
      if (this.y > height + 20) {
        this.reset(false);
      }
      // Wrap around sides
      if (this.x > width + 20) this.x = -20;
      if (this.x < -20) this.x = width + 20;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      // Perspective flip effect
      const scaleY = Math.cos(this.flip);
      ctx.scale(1, scaleY);

      ctx.beginPath();
      // Organic curved petal shape (jasmine / lily petal)
      const w = this.size;
      const h = this.size * 1.35;
      
      ctx.moveTo(0, -h / 2);
      ctx.bezierCurveTo(w / 1.6, -h / 2, w / 1.6, h / 3, 0, h / 2);
      ctx.bezierCurveTo(-w / 1.6, h / 3, -w / 1.6, -h / 2, 0, -h / 2);

      const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      grad.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.color.a})`);
      grad.addColorStop(1, `rgba(${this.color.r - 15}, ${this.color.g - 15}, ${this.color.b - 10}, ${this.color.a * 0.85})`);

      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(15, 43, 72, 0.12)';
      ctx.shadowBlur = 4;
      ctx.fill();

      // Subtle petal vein highlight
      ctx.beginPath();
      ctx.moveTo(0, -h / 2.5);
      ctx.lineTo(0, h / 3);
      ctx.strokeStyle = `rgba(255, 255, 255, 0.65)`;
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.restore();
    }
  }

  // Initialize petals
  for (let i = 0; i < PETAL_COUNT; i++) {
    petals.push(new Petal());
  }

  // Animation Loop with Visibility Check
  let isTabVisible = true;
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) {
      loop();
    }
  });

  function loop() {
    if (!isTabVisible) return;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < petals.length; i++) {
      petals[i].update();
      petals[i].draw(ctx);
    }

    animationFrameId = requestAnimationFrame(loop);
  }

  loop();
})();
