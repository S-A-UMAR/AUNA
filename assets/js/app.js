/* ==========================================================================
   AUNA DIGITAL AGENCY - CORE JS ENGINE (Multi-Page)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- Universal inits (run on every page) ---

  // Scroll Reveals (IntersectionObserver fallback for CSS scroll-driven anim)
  initScrollReveals();

  // Mouse move tracker for card glow effects
  initCardHoverGlows();

  // Mobile Hamburger Menu
  initMobileMenu();

  // Mark the active nav link based on current page filename
  initActiveNavLink();

  // --- Page-specific inits (only when relevant DOM elements exist) ---

  // Developer Terminal: present on all pages
  if (document.getElementById('terminal-widget')) {
    new AunaTerminal();
  }

  // Budget Estimator: contact.html only
  if (document.getElementById('estimate-total-val')) {
    new AunaBudgetEstimator();
  }

  // Portfolio Viewer / Case Study Modal: index.html + portfolio.html
  if (document.getElementById('dialog-overlay')) {
    new AunaPortfolioViewer();
  }

  // 3D Canvas Hero: index.html only
  if (document.getElementById('hero-canvas')) {
    window.initAunaCanvas('hero-canvas');
  }
});

/* ==========================================================================
   1. ACTIVE NAV LINK DETECTION
   ========================================================================== */
function initActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    // Match by filename — strip leading './' if present
    if (href && href.replace('./', '') === page) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ==========================================================================
   2. DEVELOPER TERMINAL CONSOLE WIDGET
   ========================================================================== */
class AunaTerminal {
  constructor() {
    this.widget = document.getElementById('terminal-widget');
    this.header = document.getElementById('terminal-header');
    this.body = document.getElementById('terminal-body');
    this.input = document.getElementById('terminal-input');
    this.promptLine = document.getElementById('terminal-input-row');
    this.toggleBtn = document.getElementById('terminal-toggle-dot');
    this.isExpanded = false;

    if (!this.widget) return;

    this.setupListeners();
    this.logWelcomeMessage();
  }

  setupListeners() {
    // Expand/Collapse click on header
    this.header.addEventListener('click', () => this.toggleTerminal());

    // Expand click toggle btn
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleTerminal();
      });
    }

    // Capture user command keys
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = this.input.value.trim();
        this.input.value = '';
        if (cmd) {
          this.executeCommand(cmd);
        }
      }
    });

    // Toggle shortcut (Backquote / Grave Accent key)
    window.addEventListener('keydown', (e) => {
      if (e.key === '`') {
        e.preventDefault();
        this.toggleTerminal();
      }
    });

    // Focus input when clicking inside body
    this.body.addEventListener('click', () => {
      this.input.focus();
    });
  }

  toggleTerminal() {
    this.isExpanded = !this.isExpanded;
    if (this.isExpanded) {
      this.widget.classList.add('active');
      this.input.focus();
      this.toggleBtn?.classList.add('active');
    } else {
      this.widget.classList.remove('active');
      this.input.blur();
      this.toggleBtn?.classList.remove('active');
    }
  }

  log(text, className = '') {
    const row = document.createElement('div');
    row.className = `terminal-row ${className}`;
    row.innerHTML = text;
    this.body.insertBefore(row, this.promptLine);
    this.body.scrollTop = this.body.scrollHeight;
  }

  logWelcomeMessage() {
    this.log('AUNA Digital Agency [OS v1.0.0-PROD]', 'terminal-welcome');
    this.log('Type <span class="text-primary">help</span> to view available terminal commands or press ` to toggle console.');
    this.log('------------------------------------------------------------');
  }

  executeCommand(cmdText) {
    // Log entered command line
    this.log(`<span class="terminal-prompt">guest@auna:~$</span> ${cmdText}`, 'input-line');

    const cleanCmd = cmdText.toLowerCase().trim();
    const args = cleanCmd.split(' ');
    const command = args[0];

    switch (command) {
      case 'help':
        this.log('Available Commands:<br>' +
                 '  <span class="text-primary">help</span>       - Display list of CLI commands.<br>' +
                 '  <span class="text-primary">about</span>      - Story, values and tech stack of AUNA.<br>' +
                 '  <span class="text-primary">services</span>   - Overview of our development &amp; design offerings.<br>' +
                 '  <span class="text-primary">portfolio</span>  - Print out details of our featured work.<br>' +
                 '  <span class="text-primary">contact</span>    - Show AUNA WhatsApp, email, and social handles.<br>' +
                 '  <span class="text-primary">neofetch</span>   - Print AUNA Digital Agency system information.<br>' +
                 '  <span class="text-primary">matrix</span>     - Run matrix code rain simulation.<br>' +
                 '  <span class="text-primary">clear</span>      - Clear terminal logs.');
        break;

      case 'clear':
        const rows = this.body.querySelectorAll('.terminal-row');
        rows.forEach(r => r.remove());
        break;

      case 'about':
        this.log('<span class="text-primary">AUNA Digital Agency</span> is a modern software development &amp; design agency.<br>' +
                 'We build scalable, premium digital products for startups and fast-growing businesses.<br>' +
                 '<b>Core Values:</b> Strategy-first planning, pixel-perfect user experiences, high-performance clean code.<br>' +
                 '<b>Team Size:</b> 5+ specialists.');
        break;

      case 'services':
        this.log('<b>AUNA SERVICES SPECIFICATION:</b><br>' +
                 '  [01] <b>Web Development</b> - High performance Jamstack &amp; custom React websites.<br>' +
                 '  [02] <b>UI/UX Design</b> - Sleek design systems, wireframing, UX maps in Figma.<br>' +
                 '  [03] <b>Full Stack Solutions</b> - Scalable API backends using Django &amp; PostgreSQL.<br>' +
                 '  [04] <b>Brand Identity</b> - Typography, logo assets, digital guidelines.');
        break;

      case 'portfolio':
        this.log('<b>FEATURED CASE STUDIES:</b><br>' +
                 '  1. <span class="text-primary">Apex Fintech Platform</span> (Full-Stack application)<br>' +
                 '  2. <span class="text-primary">Sora AI SaaS Landing Page</span> (Interactive UI/UX &amp; Web Dev)<br>' +
                 '  3. <span class="text-primary">Zephyr Fashion Store</span> (E-commerce Web Dev &amp; Branding)<br>' +
                 '  4. <span class="text-primary">Nova Crypto Analytics</span> (Dashboard UI/UX Design)');
        break;

      case 'contact':
        this.log('<b>LET\'S BUILD SOMETHING TOGETHER:</b><br>' +
                 '  Email:    <a href="mailto:hello@auna.agency" class="text-primary">hello@auna.agency</a><br>' +
                 '  WhatsApp: <a href="https://wa.me/2348000000000" target="_blank" class="text-primary">+234 (80) 0000 0000</a><br>' +
                 '  Location: Abuja, Nigeria<br>' +
                 '  Or visit <a href="contact.html" class="text-primary">contact.html</a> to use the interactive cost calculator.');
        break;

      case 'neofetch':
        const neofetchArt =
`  _   _   _   _  
 / \\ / \\ / \\ / \\ 
( A | U | N | A )  <b>OS:</b> AUNA Digital OS v1.0.0
 \\_/ \\_/ \\_/ \\_/   <b>Uptime:</b> 99.99% (Client focused)
                   <b>Shell:</b> developer-first-zsh
                   <b>Main Stack:</b> JS / HTML5 / CSS3 / Django
                   <b>Accents:</b> #B7F36B (Neon Green)
                   <b>Core:</b> Designers &amp; Programmers`;
        this.log(neofetchArt.replace(/\n/g, '<br>'));
        break;

      case 'matrix':
        this.log('Initializing matrix code stream...', 'text-primary');
        let count = 0;
        const matrixInterval = setInterval(() => {
          if (count > 8) {
            clearInterval(matrixInterval);
            this.log('Simulation complete. Ready for input.', 'text-primary');
            return;
          }
          let stream = '';
          for (let i = 0; i < 40; i++) {
            stream += Math.random() > 0.5 ? String.fromCharCode(Math.floor(Math.random() * 93) + 33) : ' ';
          }
          this.log(`<span class="text-primary">${stream}</span>`);
          count++;
        }, 120);
        break;

      default:
        this.log(`Command not found: <span class="text-primary">${command}</span>. Type <span class="text-primary">help</span> for commands.`, 'error');
    }
  }
}

/* ==========================================================================
   3. INTERACTIVE BUDGET / SCOPE ESTIMATOR
   ========================================================================== */
class AunaBudgetEstimator {
  constructor() {
    this.services = document.querySelectorAll('.estimator-service-cb');
    this.pageSlider = document.getElementById('estimator-pages');
    this.pageVal = document.getElementById('estimator-pages-val');
    this.urgencySlider = document.getElementById('estimator-urgency');
    this.urgencyVal = document.getElementById('estimator-urgency-val');
    this.totalValDisplay = document.getElementById('estimate-total-val');
    this.contactMsg = document.getElementById('contact-message');

    if (!this.totalValDisplay) return;

    this.setupListeners();
    this.calculateTotal();
  }

  setupListeners() {
    this.services.forEach(cb => {
      cb.addEventListener('change', () => this.calculateTotal());
    });

    this.pageSlider.addEventListener('input', () => {
      this.pageVal.innerText = this.pageSlider.value;
      this.calculateTotal();
    });

    this.urgencySlider.addEventListener('input', () => {
      const labels = { '1': 'Standard (4-6 weeks)', '2': 'Fast (2-4 weeks)', '3': 'Expedited (1-2 weeks)' };
      this.urgencyVal.innerText = labels[this.urgencySlider.value];
      this.calculateTotal();
    });
  }

  calculateTotal() {
    let basePrice = 0;
    const selectedServices = [];

    this.services.forEach(cb => {
      if (cb.checked) {
        basePrice += parseInt(cb.dataset.price, 10);
        selectedServices.push(cb.value);
      }
    });

    if (selectedServices.length === 0) {
      this.totalValDisplay.innerText = '$0';
      return;
    }

    const pages = parseInt(this.pageSlider.value, 10);
    const pageMultiplier = pages * 150;
    
    const urgency = parseInt(this.urgencySlider.value, 10);
    const urgencyMultiplier = urgency === 1 ? 1.0 : urgency === 2 ? 1.25 : 1.5;

    const minEstimate = Math.round((basePrice + pageMultiplier) * urgencyMultiplier);
    const maxEstimate = Math.round(minEstimate * 1.35);

    const formattedRange = `$${minEstimate.toLocaleString()} - $${maxEstimate.toLocaleString()}`;
    this.totalValDisplay.innerText = formattedRange;

    if (this.contactMsg) {
      this.updateMessageField(selectedServices, pages, urgency, formattedRange);
    }
  }

  updateMessageField(services, pages, urgency, estimate) {
    const urgencyLabels = { '1': 'Standard', '2': 'Fast-tracked', '3': 'Expedited' };
    const formattedServices = services.map(s => `• ${s}`).join('\n');
    
    const generatedMessage =
`Hi AUNA Team,\n\n` +
`I am interested in starting a project with the following scope:\n` +
`Services Required:\n${formattedServices}\n` +
`Estimated Pages/Screens: ${pages}\n` +
`Project Timeline: ${urgencyLabels[urgency]}\n` +
`Estimated Budget: ${estimate}\n\n` +
`Let's schedule a call to discuss the project details!`;

    if (!this.contactMsg.dataset.dirty) {
      this.contactMsg.value = generatedMessage;
    }

    this.contactMsg.addEventListener('input', () => {
      this.contactMsg.dataset.dirty = 'true';
    }, { once: true });
  }
}

/* ==========================================================================
   4. CASE STUDY DETAIL DRAWER / MODAL VIEWER
   ========================================================================== */
class AunaPortfolioViewer {
  constructor() {
    this.cards = document.querySelectorAll('.portfolio-card');
    this.overlay = document.getElementById('dialog-overlay');
    this.box = document.getElementById('dialog-box');
    this.closeBtn = document.getElementById('close-dialog');
    
    this.dialogTitle = document.getElementById('dialog-title');
    this.dialogMeta = document.getElementById('dialog-meta');
    this.dialogIndustry = document.getElementById('dialog-industry');
    this.dialogTimeline = document.getElementById('dialog-timeline');
    this.dialogClient = document.getElementById('dialog-client');
    this.dialogDesc = document.getElementById('dialog-desc');
    this.dialogProblem = document.getElementById('dialog-problem');
    this.dialogSolution = document.getElementById('dialog-solution');
    this.dialogTechGrid = document.getElementById('dialog-tech-grid');

    if (!this.overlay) return;

    // Case Studies DB
    this.caseStudies = {
      'apex-fintech': {
        title: 'Apex Fintech platform',
        category: 'Full Stack Development',
        industry: 'Fintech & Wealth Management',
        timeline: '16 Weeks',
        client: 'Apex Capital Inc.',
        description: 'Apex Capital needed a high-performance web dashboard to allow their retail users to track investments, view portfolio distributions, and execute micro-trades instantly. AUNA designed and built a highly secure Django-powered application integrated with a React dashboard, utilizing OKLCH design systems for high accessibility.',
        problem: 'The client had a legacy platform suffering from slow load speeds (LCP > 5s), leading to transaction abandonment. Additionally, the complex navigation dashboard caused high cognitive overload for users.',
        solution: 'We rebuilt their entire backend architecture using scalable Django API routes with optimized database queries, reducing data fetching latency by 72%. We designed a minimalist dark theme UI featuring clear typography to highlight critical investment stats.',
        tech: ['Django', 'Python', 'React', 'PostgreSQL', 'TailwindCSS', 'REST APIs', 'Highcharts']
      },
      'sora-saas': {
        title: 'Sora AI SaaS Landing Page',
        category: 'Web Dev & UI/UX Design',
        industry: 'Artificial Intelligence Startup',
        timeline: '6 Weeks',
        client: 'Sora Labs',
        description: 'AUNA designed a premium, interactive product landing page to announce Sora Labs\' video generation API. The layout leverages modern scroll-driven element reveals, neon glass accents, and responsive layout grids to capture leads.',
        problem: 'Sora Labs needed a website that immediately communicated cutting-edge innovation. Standard SaaS templates failed to convey the high-tech, fluid nature of AI-generated video.',
        solution: 'We engineered a dark-mode website featuring parallax scroll-driven visual transitions, a customized interactive Canvas visual that generates geometric video ripples on mouse movement, and seamless lead acquisition forms.',
        tech: ['HTML5', 'CSS3', 'JavaScript', 'Canvas 2D', 'CSS View Timelines', 'Framer Motion Style', 'Google Fonts']
      },
      'zephyr-ecommerce': {
        title: 'Zephyr Fashion Store',
        category: 'Web Development & Branding',
        industry: 'D2C Retail & E-Commerce',
        timeline: '10 Weeks',
        client: 'Zephyr Apparel',
        description: 'A modern design and e-commerce experience for Zephyr Apparel. The shop features rich product carousels, responsive grid masonry, micro-interactions for adding items to carts, and a scalable Django checkout system.',
        problem: 'Zephyr needed to stand out in a saturated high-street fashion market. Their previous site lacked distinct brand personality and suffered from rigid layout structures.',
        solution: 'We created a high-contrast design system featuring Space Grotesk headings, responsive container layouts, and soft-edge fades for products. Implemented a lightning-fast checkout flow with minimal user friction.',
        tech: ['Vanilla JS', 'Django CMS', 'Stripe Integration', 'CSS Grid', 'Custom Webpack', 'Google Fonts']
      },
      'nova-crypto': {
        title: 'Nova Crypto Analytics',
        category: 'UI/UX Design',
        industry: 'Web3 & Blockchain Technology',
        timeline: '8 Weeks',
        client: 'Nova Protocol',
        description: 'A comprehensive visual design and UX research roadmap for a crypto portfolio tracker. AUNA designed an extremely premium dashboard with a robust dark-theme grid layout, highlighting token metrics and live chart indicators.',
        problem: 'Crypto platforms are notoriously complex. Users struggled to read real-time candlestick data and configure multiple wallets on mobile screen sizes.',
        solution: 'We completed deep UX user-journey mapping, leading to a mobile-first dashboard layout. We designed a clear grid containing custom card widgets, optimized touch targets (min 44px), and clear primary CTAs for transaction triggers.',
        tech: ['Figma UI/UX', 'Design Systems', 'User Research', 'Wireframing', 'SVG Vector Art']
      }
    };

    this.setupListeners();
  }

  setupListeners() {
    this.cards.forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.project;
        if (id && this.caseStudies[id]) {
          this.openCaseStudy(this.caseStudies[id]);
        }
      });
    });

    this.closeBtn.addEventListener('click', () => this.closeCaseStudy());
    this.overlay.addEventListener('click', () => this.closeCaseStudy());
    this.box.addEventListener('click', (e) => e.stopPropagation());
  }

  openCaseStudy(data) {
    this.dialogTitle.innerText = data.title;
    this.dialogMeta.innerText = data.category;
    this.dialogIndustry.innerText = data.industry;
    this.dialogTimeline.innerText = data.timeline;
    this.dialogClient.innerText = data.client;
    this.dialogDesc.innerText = data.description;
    this.dialogProblem.innerText = data.problem;
    this.dialogSolution.innerText = data.solution;

    this.dialogTechGrid.innerHTML = '';
    data.tech.forEach(t => {
      const badge = document.createElement('span');
      badge.className = 'tech-badge';
      badge.innerText = t;
      this.dialogTechGrid.appendChild(badge);
    });

    this.overlay.removeAttribute('hidden');
    setTimeout(() => {
      this.box.removeAttribute('hidden');
    }, 50);

    document.body.style.overflow = 'hidden';
  }

  closeCaseStudy() {
    this.box.setAttribute('hidden', 'true');
    setTimeout(() => {
      this.overlay.setAttribute('hidden', 'true');
    }, 400);
    document.body.style.overflow = '';
  }
}

/* ==========================================================================
   5. INTERACTIVE TEAM BIOS TERMINAL EASTER EGG (ABOUT PAGE)
   ========================================================================== */
window.showTeamBio = (name) => {
  const terminal = document.getElementById('terminal-widget');
  const input = document.getElementById('terminal-input');
  
  if (!terminal || !input) return;

  terminal.classList.add('active');
  document.getElementById('terminal-toggle-dot')?.classList.add('active');

  let commits = '';
  if (name === 'Umar') {
    commits = 'git log --author="Umar" -n 3<br>' +
              '<span class="text-primary">commit b7f36b901a (HEAD)</span><br>' +
              'Author: Umar &lt;umar@auna.agency&gt;<br>' +
              'Date:   Sun Jun 7 14:10:05 2026 +0100<br><br>' +
              '    feat: implemented 3D wireframe canvas math engine with scroll and mouse tracking<br>' +
              '    chore: optimized compositor threads on CSS view transitions<br>' +
              '    fix: resolved layout shift on mobile grid templates';
  } else if (name === 'Sarah') {
    commits = 'git log --author="Sarah" -n 3<br>' +
              '<span class="text-primary">commit a3b4c5d6e7</span><br>' +
              'Author: Sarah &lt;sarah@auna.agency&gt;<br>' +
              'Date:   Sat Jun 6 11:24:55 2026 +0100<br><br>' +
              '    design: refined dark theme surface HSL values &amp; premium contrast balance<br>' +
              '    feat: built interactive budget estimate slider component<br>' +
              '    docs: updated UI guidelines and custom accessibility patterns';
  } else if (name === 'David') {
    commits = 'git log --author="David" -n 3<br>' +
              '<span class="text-primary">commit f8f8f899aa</span><br>' +
              'Author: David &lt;david@auna.agency&gt;<br>' +
              'Date:   Fri Jun 5 17:45:10 2026 +0100<br><br>' +
              '    feat: set up Django API routing endpoints and contact form logs CMS<br>' +
              '    perf: optimized PostgreSQL indexing on dashboard metrics database<br>' +
              '    security: audited data transit policies for user lead generation';
  }

  const body = document.getElementById('terminal-body');
  const promptLine = document.getElementById('terminal-input-row');
  
  const row = document.createElement('div');
  row.className = 'terminal-row';
  row.innerHTML = `<span class="terminal-prompt">guest@auna:~$</span> query-team-member --name=${name}`;
  body.insertBefore(row, promptLine);

  const rowCommits = document.createElement('div');
  rowCommits.className = 'terminal-row text-primary';
  rowCommits.style.marginTop = '0.5rem';
  rowCommits.style.marginBottom = '1rem';
  rowCommits.innerHTML = commits;
  body.insertBefore(rowCommits, promptLine);

  body.scrollTop = body.scrollHeight;
  input.focus();
};

/* ==========================================================================
   6. SCROLL REVEAL OBSERVER (FALLBACK)
   ========================================================================== */
function initScrollReveals() {
  const supportsCSSScrollTimeline =
    window.CSS &&
    CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

  if (!supportsCSSScrollTimeline) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => {
      observer.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.remove('reveal');
      el.classList.add('sd-reveal');
    });
  }
}

/* ==========================================================================
   7. INTERACTIVE CARD HOVER GLOWS
   ========================================================================== */
function initCardHoverGlows() {
  const cards = document.querySelectorAll('.card-glow');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ==========================================================================
   8. MOBILE RESPONSIVE HAMBURGER MENU
   ========================================================================== */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const links = menu?.querySelectorAll('.nav-link');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    menu.classList.toggle('active');
  });

  links.forEach(l => {
    l.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('active');
    });
  });
}
