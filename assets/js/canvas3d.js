/* ==========================================================================
   AUNA DIGITAL AGENCY - 3D CANVAS HERO VISUAL
   ========================================================================== */

class AunaCanvas3D {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    
    // Theme Colors
    this.colorNeon = '#B7F36B';
    this.colorNeonRGB = '183, 243, 107';
    this.colorGrid = 'rgba(44, 60, 53, 0.2)';
    this.colorTextDim = '#5c6462';

    // Interaction State
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.scrollRotation = 0;
    this.time = 0;
    this.isHovering = false;

    // 3D Shape Definition (AUNA Abstract Hexagonal Bipyramid)
    // Vertices (x, y, z)
    this.vertices = [
      { x: 0, y: -120, z: 0 },   // Top point [0]
      { x: 0, y: 120, z: 0 },    // Bottom point [1]
      
      // Middle ring (hexagonal base)
      { x: 80, y: 0, z: 0 },     // Ring 0 [2]
      { x: 40, y: 0, z: 69.3 },  // Ring 1 [3]
      { x: -40, y: 0, z: 69.3 }, // Ring 2 [4]
      { x: -80, y: 0, z: 0 },    // Ring 3 [5]
      { x: -40, y: 0, z: -69.3 },// Ring 4 [6]
      { x: 40, y: 0, z: -69.3 },  // Ring 5 [7]
      
      // Inner core pyramid (floating)
      { x: 0, y: -30, z: 0 },    // Core top [8]
      { x: 20, y: 15, z: 11.5 }, // Core ring 1 [9]
      { x: -20, y: 15, z: 11.5 },// Core ring 2 [10]
      { x: 0, y: 15, z: -23 }    // Core ring 3 [11]
    ];

    // Edges (connections between vertex indices)
    this.edges = [
      // Top pyramid connections
      [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
      // Bottom pyramid connections
      [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7],
      // Ring connections
      [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2],
      
      // Inner core connections
      [8, 9], [8, 10], [8, 11], [9, 10], [10, 11], [11, 9]
    ];

    // 3D Particles / Constellation System
    this.particles = [];
    this.numParticles = 45;

    // Rotation Angles (radians)
    this.rotation = { x: 0.3, y: 0.5, z: 0 };
    this.targetRotation = { x: 0.3, y: 0.5 };
    
    // Animation control
    this.animationFrameId = null;

    this.init();
  }

  init() {
    this.resize();
    this.createParticles();
    this.setupListeners();
    this.animate();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    
    // Center point
    this.centerX = this.width / 2;
    this.centerY = this.height / 2;
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        // 3D coordinates in space relative to center
        x: (Math.random() - 0.5) * 450,
        y: (Math.random() - 0.5) * 450,
        z: (Math.random() - 0.5) * 450,
        // Velocities
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 1.5 + 0.5,
        baseAlpha: Math.random() * 0.4 + 0.2
      });
    }
  }

  setupListeners() {
    window.addEventListener('resize', () => this.resize());

    // Mouse movement
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Check if mouse is within canvas boundaries
      if (x >= 0 && x <= this.width && y >= 0 && y <= this.height) {
        this.isHovering = true;
        // Normalize mouse to -1 to 1 range
        this.mouse.targetX = (x / this.width - 0.5) * 2;
        this.mouse.targetY = (y / this.height - 0.5) * 2;
      } else {
        this.isHovering = false;
        this.mouse.targetX = 0;
        this.mouse.targetY = 0;
      }
    });

    // Scroll listener for rotation velocity
    window.addEventListener('scroll', () => {
      this.scrollRotation = window.scrollY * 0.002;
    });
  }

  // 3D Rotation helper
  rotateX(point, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const y = point.y * cos - point.z * sin;
    const z = point.y * sin + point.z * cos;
    return { x: point.x, y, z };
  }

  rotateY(point, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const x = point.x * cos + point.z * sin;
    const z = -point.x * sin + point.z * cos;
    return { x, y: point.y, z };
  }

  rotateZ(point, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const x = point.x * cos - point.y * sin;
    const y = point.x * sin + point.y * cos;
    return { x, y, z: point.z };
  }

  // Project 3D coordinates to 2D screen coordinate space
  project(point) {
    const fov = 400; // Perspective focal length
    const distance = 400; // Distance from camera
    const scale = fov / (fov + point.z + distance);
    
    // Scale shape up to 1.95 on large screens, and keep it around 1.45 on mobile to avoid clipping
    const sizeFactor = this.width < 500 ? 1.45 : 1.95;
    
    return {
      x: point.x * scale * sizeFactor + this.centerX,
      y: point.y * scale * sizeFactor + this.centerY,
      scale: scale
    };
  }

  animate() {
    this.time += 0.008;

    // Clear Canvas with slight alpha to leave a faint trail (gives futuristic organic motion)
    this.ctx.fillStyle = '#0B0F0D';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Smooth lerping of mouse coords
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;

    // Base spin + scroll rotation + mouse parallax offset
    const autoSpinY = this.time * 0.5;
    const autoSpinX = Math.sin(this.time * 0.25) * 0.2;
    
    const finalRotY = autoSpinY + this.scrollRotation + (this.mouse.x * 0.8);
    const finalRotX = autoSpinX + (this.mouse.y * 0.6);

    // Project Dodecahedron Vertices
    const projectedVertices = this.vertices.map(v => {
      // 1. Apply auto-rotations + user input
      let rot = this.rotateY(v, finalRotY);
      rot = this.rotateX(rot, finalRotX);
      rot = this.rotateZ(rot, this.time * 0.1);
      
      // 2. Project to 2D
      return this.project(rot);
    });

    // Draw background particles / constellation
    this.particles.forEach(p => {
      // Rotate and project particles
      let pRot = this.rotateY(p, finalRotY * 0.3);
      pRot = this.rotateX(pRot, finalRotX * 0.3);
      const proj = this.project(pRot);

      // Drifting particles motion
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      // Bound checking
      const boundary = 250;
      if (Math.abs(p.x) > boundary) p.vx *= -1;
      if (Math.abs(p.y) > boundary) p.vy *= -1;
      if (Math.abs(p.z) > boundary) p.vz *= -1;

      // Draw particle node
      const alpha = Math.max(0.1, p.baseAlpha * proj.scale);
      this.ctx.fillStyle = `rgba(${this.colorNeonRGB}, ${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(proj.x, proj.y, p.size * proj.scale, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Connect particle to nearby vertices of the 3D logo shape
      projectedVertices.forEach(v => {
        const dx = proj.x - v.x;
        const dy = proj.y - v.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 100) {
          const lineAlpha = (1 - dist / 100) * 0.08 * proj.scale;
          this.ctx.strokeStyle = `rgba(${this.colorNeonRGB}, ${lineAlpha})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.beginPath();
          this.ctx.moveTo(proj.x, proj.y);
          this.ctx.lineTo(v.x, v.y);
          this.ctx.stroke();
        }
      });
    });

    // Draw 3D wireframe edges
    this.edges.forEach(edge => {
      const p1 = projectedVertices[edge[0]];
      const p2 = projectedVertices[edge[1]];

      // Draw shadow glow lines under
      this.ctx.strokeStyle = `rgba(${this.colorNeonRGB}, 0.05)`;
      this.ctx.lineWidth = 4 * ((p1.scale + p2.scale) / 2);
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(p2.x, p2.y);
      this.ctx.stroke();

      // Main wireframe lines
      const depthAlpha = ((p1.scale + p2.scale) / 2) * 0.45;
      
      // Set distinct styling for inner core vs outer wireframe
      const isInner = edge[0] >= 8 || edge[1] >= 8;
      
      this.ctx.strokeStyle = isInner
        ? `rgba(255, 255, 255, ${depthAlpha * 0.7})`
        : `rgba(${this.colorNeonRGB}, ${depthAlpha})`;
      
      this.ctx.lineWidth = isInner ? 1 : 1.25;
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(p2.x, p2.y);
      this.ctx.stroke();
    });

    // Draw vertex dots with subtle glowing circles
    projectedVertices.forEach((v, index) => {
      const isInner = index >= 8;
      const size = isInner ? 2.5 * v.scale : 4 * v.scale;
      
      // Neon green core glow
      this.ctx.fillStyle = isInner ? '#FFFFFF' : this.colorNeon;
      this.ctx.beginPath();
      this.ctx.arc(v.x, v.y, size, 0, Math.PI * 2);
      this.ctx.fill();

      // Outer halo ring for visual touch
      if (!isInner) {
        this.ctx.strokeStyle = `rgba(${this.colorNeonRGB}, 0.25)`;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(v.x, v.y, size * 2.2, 0, Math.PI * 2);
        this.ctx.stroke();
      }
    });

    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  // Call this when views change to clean up resources if needed
  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}

// Global initialization helper
window.initAunaCanvas = (canvasId) => {
  return new AunaCanvas3D(canvasId);
};
