"use strict";

/* =========================
   PRELOADER (safe hide)
========================= */
function hidePreloader() {
  const preloader = document.getElementById("preloader");
  if (preloader) preloader.style.display = "none";
}
window.addEventListener("load", hidePreloader);
document.addEventListener("DOMContentLoaded", hidePreloader);
window.addEventListener("error", hidePreloader);
window.addEventListener("unhandledrejection", hidePreloader);

/* =========================
   SAFE INIT WRAPPER
========================= */
function safeInit(fn, label) {
  try {
    fn();
  } catch (err) {
    console.error(`INIT ERROR (${label}):`, err);
    hidePreloader();
  }
}

/* =========================
   DOM READY
========================= */
document.addEventListener("DOMContentLoaded", () => {
  safeInit(initStickyHeader, "sticky-header");
  safeInit(initMobileMenu, "mobile-menu");
  safeInit(initNavigation, "navigation");
  safeInit(initSmoothScrollWithOffset, "smooth-scroll");

  safeInit(initWelcome, "welcome");

  safeInit(initServices, "services");
  safeInit(initTeamData, "team-data");
  safeInit(initPricing, "pricing");
  safeInit(initDealTimer, "deal-timer");

  safeInit(ensureContactFormExists, "contact-render-or-keep");
  safeInit(initContactForm, "contact-form");

  safeInit(initTeamSlider, "team-slider");
  safeInit(initBlog, "blog");
  safeInit(initFooter, "footer");
});

/* =========================
   1) STICKY HEADER
========================= */
function initStickyHeader() {
  const header = document.querySelector(".header-area");
  if (!header) return;

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 100) header.classList.add("header-sticky");
      else header.classList.remove("header-sticky");
    },
    { passive: true }
  );
}

/* =========================
   2) MOBILE MENU TOGGLE
========================= */
function initMobileMenu() {
  const menuTrigger = document.querySelector(".menu-trigger");
  const nav = document.querySelector(".nav");
  if (!menuTrigger || !nav) return;

  menuTrigger.addEventListener("click", () => {
    menuTrigger.classList.toggle("active");
    const isOpen = nav.classList.toggle("open");
    nav.style.display = isOpen ? "block" : "none";
  });
}

/* =========================
   3) SMOOTH SCROLL
========================= */
function initSmoothScrollWithOffset() {
  function getOffset() {
    const nav = document.querySelector(".header-area .main-nav");
    if (!nav) return 0;
    const r = nav.getBoundingClientRect();
    return Math.max(0, Math.round(r.bottom) - 100);
  }

  function scrollToHash(hash) {
    if (!hash || !hash.startsWith("#")) return false;
    const target = document.querySelector(hash);
    if (!target) return false;

    const top = target.getBoundingClientRect().top + window.pageYOffset - getOffset();
    window.scrollTo({ top, behavior: "smooth" });
    return true;
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;

    const href = a.getAttribute("href") || "";
    if (!href.includes("#")) return;

    let url;
    try {
      url = new URL(a.href, location.href);
    } catch {
      return;
    }

    const samePage = url.pathname === location.pathname;
    if (!samePage) return;

    const hash = url.hash;
    if (!hash || hash === "#") return;

    const ok = scrollToHash(hash);
    if (!ok) return;

    e.preventDefault();

    // close mobile menu
    const nav = document.querySelector(".nav");
    const menuTrigger = document.querySelector(".menu-trigger");
    if (menuTrigger) menuTrigger.classList.remove("active");
    if (nav) {
      nav.classList.remove("open");
      nav.style.display = "";
    }
  });

  if (location.hash) {
    const h = location.hash;
    setTimeout(() => scrollToHash(h), 50);
  }
}

/* =========================
   4) NAVIGATION (dynamic + scroll spy)
========================= */
function initNavigation() {
  const nav = document.getElementById("main-nav");
  if (!nav) return;

  const isIndex =
    location.pathname.endsWith("/") ||
    location.pathname.endsWith("index.html") ||
    !location.pathname.includes(".html");

  const sec = (hash) => (isIndex ? hash : `index.html${hash}`);

  const navItems = [
    { text: "Home", link: sec("#welcome") },
    { text: "Services", link: sec("#services") },
    { text: "Team", link: sec("#team") },
    { text: "Pricing", link: sec("#pricing") },
    { text: "Blog", link: sec("#blog") },
    { text: "Contact", link: sec("#contact-us") },
    { text: "Author", link: "author.html" },
    { text: "Download ZIP", link: "assets/downloads/MarketingProZip.zip", download: true },
    { text: "Docs", link: "assets/documentacion/Document (1).pdf", download: true }
  ];

  // render nav
  nav.innerHTML = "";
  navItems.forEach((item) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.textContent = item.text;
    a.href = item.link;

    if (item.download) a.setAttribute("download", "");
    if (!isIndex && item.link === "author.html") a.classList.add("active");

    li.appendChild(a);
    nav.appendChild(li);
  });

  // click handling (active + close mobile)
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;

    const href = a.getAttribute("href") || "";
    if (!href.includes("#")) return;

    // on index: active instantly
    if (isIndex) {
      nav.querySelectorAll("a").forEach((x) => x.classList.remove("active"));
      a.classList.add("active");
    }

    // close mobile
    const menuTrigger = document.querySelector(".menu-trigger");
    if (menuTrigger) menuTrigger.classList.remove("active");
    nav.classList.remove("open");
    nav.style.display = "";
  });

  // scroll spy only on index
  if (isIndex) {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = nav.querySelectorAll('a[href^="#"]');

    function setActiveOnScroll() {
      const scrollY = window.pageYOffset + 160;
      let currentId = null;

      sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollY >= top && scrollY < top + height) currentId = section.id;
      });

      if (currentId) {
        navLinks.forEach((x) => x.classList.remove("active"));
        const active = nav.querySelector(`a[href="#${currentId}"]`);
        if (active) active.classList.add("active");
      }
    }

    window.addEventListener("scroll", setActiveOnScroll, { passive: true });
    window.addEventListener("load", setActiveOnScroll);
    setActiveOnScroll();
  }
}

/* =========================
   5) WELCOME (dynamic)
========================= */
function initWelcome() {
  const welcome = document.getElementById("welcome");
  const mount = document.getElementById("welcome-mount");
  if (!welcome || !mount) return;

  const hero = {
    title: "Welcome to ",
    highlight: "MarketingPro Agency",
    text: "We craft strategies that make brands shine. From branding to full-service campaigns, we handle it all.",
    buttons: [
      { text: "Our Services", href: "#services" },
      { text: "Contact Us", href: "#contact-us" }
    ]
  };

  mount.innerHTML = `
    <div class="welcome-overlay"></div>
    <div class="header-text">
      <h1>${hero.title}<span>${hero.highlight}</span></h1>
      <p>${hero.text}</p>
      <div class="buttons">
        ${hero.buttons.map(b => `<a href="${b.href}" class="main-button-slider">${b.text}</a>`).join("")}
      </div>
    </div>
  `;
}

/* =========================
   6) SERVICES – DYNAMIC
========================= */
function initServices() {
  const servicesContainer = document.getElementById("services-list");
  if (!servicesContainer) return;

  const servicesData = [
    { icon: "fa-lightbulb-o", title: "Branding & Strategy", text: "Building your brand identity and defining strategies for maximum impact." },
    { icon: "fa-bullhorn", title: "Marketing Campaigns", text: "Designing and executing both online and offline campaigns." },
    { icon: "fa-newspaper-o", title: "PR & Media", text: "Press relations, announcements, and media coverage for your brand." },
    { icon: "fa-calendar", title: "Event Marketing", text: "Organizing promotional events, conferences, and product launches." }
  ];

  servicesContainer.innerHTML = "";
  servicesData.forEach((service) => {
    const div = document.createElement("div");
    div.className = "features-small-item";
    div.innerHTML = `
      <div class="icon"><i class="fa ${service.icon}"></i></div>
      <h4 class="features-title">${service.title}</h4>
      <p>${service.text}</p>
    `;
    servicesContainer.appendChild(div);
  });
}

/* =========================
   7) TEAM – DATA RENDER
========================= */
function initTeamData() {
  const teamTrack = document.getElementById("team-track");
  if (!teamTrack) return;

  const teamData = [
    { img: "assets/images/team1.jpg", name: "Anna Smith", role: "CEO & Founder" },
    { img: "assets/images/team2.jpg", name: "John Doe", role: "Marketing Manager" },
    { img: "assets/images/team3.jpg", name: "Maria Lopez", role: "PR & Events Lead" }
  ];

  teamTrack.innerHTML = "";
  teamData.forEach((member) => {
    const slide = document.createElement("div");
    slide.className = "team-slide";
    slide.innerHTML = `
      <div class="team-item">
        <div class="user-image">
          <img src="${member.img}" alt="${member.name}">
        </div>
        <div class="team-content">
          <div class="team-info">
            <span>${member.role}</span>
            <h4 class="user-name">${member.name}</h4>
          </div>
        </div>
      </div>
    `;
    teamTrack.appendChild(slide);
  });
}

/* =========================
   8) TEAM SLIDER
========================= */
function initTeamSlider() {
  const teamSlider = document.querySelector(".team-slider");
  const teamTrack = document.querySelector(".team-track");
  const teamSlides = document.querySelectorAll(".team-slide");
  const prevBtn = document.querySelector(".team-prev");
  const nextBtn = document.querySelector(".team-next");
  const dotsWrap = document.querySelector(".team-dots");

  if (!teamSlider || !teamTrack || teamSlides.length === 0) return;

  let index = 0;
  let timer = null;

  teamTrack.style.display = "flex";
  teamTrack.style.transition = "transform 0.5s ease";
  teamTrack.style.willChange = "transform";

  teamSlides.forEach((s) => {
    s.style.flex = "0 0 100%";
    s.style.maxWidth = "100%";
  });

  function setActiveDot(i) {
    if (!dotsWrap) return;
    const dots = dotsWrap.querySelectorAll(".team-dot");
    dots.forEach((d, di) => d.classList.toggle("active", di === i));
  }

  function go(i) {
    const max = teamSlides.length - 1;
    if (i < 0) i = max;
    if (i > max) i = 0;
    index = i;
    teamTrack.style.transform = `translateX(-${index * 100}%)`;
    setActiveDot(index);
  }

  function next() { go(index + 1); }
  function prev() { go(index - 1); }

  function startAuto() {
    stopAuto();
    timer = setInterval(next, 3000);
  }
  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  // dots init
  if (dotsWrap) {
    dotsWrap.innerHTML = "";
    teamSlides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "team-dot";
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", () => {
        go(i);
        startAuto();
      });
      dotsWrap.appendChild(dot);
    });
  }

  if (prevBtn) prevBtn.addEventListener("click", () => { prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { next(); startAuto(); });

  teamSlider.addEventListener("mouseenter", stopAuto);
  teamSlider.addEventListener("mouseleave", startAuto);

  go(0);
  startAuto();
}

/* =========================
   9) PRICING – DYNAMIC (SALE on Standard)
========================= */
function initPricing() {
  const pricingGrid = document.getElementById("pricing-grid");
  if (!pricingGrid) return;

  const pricingData = [
    {
      title: "Basic",
      price: 499,
      period: "/ month",
      isActive: false,
      features: [
        { text: "Strategy & Branding", active: true },
        { text: "1 Campaign / month", active: false },
        { text: "PR Support", active: false },
        { text: "Event Marketing", active: false }
      ]
    },
    {
      title: "Standard",
      price: 999,
      salePrice: 799,
      period: "/ month",
      isActive: true,
      isSale: true,
      features: [
        { text: "Branding & Strategy", active: true },
        { text: "Marketing Campaigns", active: true },
        { text: "PR & Media", active: true },
        { text: "Event Marketing", active: false }
      ]
    },
    {
      title: "Premium",
      price: 1499,
      period: "/ month",
      isActive: false,
      features: [
        { text: "All Services Included", active: true },
        { text: "Custom Campaigns", active: true },
        { text: "Event Marketing", active: true },
        { text: "Full PR Coverage", active: true }
      ]
    }
  ];

  pricingGrid.innerHTML = "";

  pricingData.forEach((plan) => {
    const card = document.createElement("div");
    card.className = `pricing-item${plan.isActive ? " active" : ""}`;

    const listHtml = plan.features
      .map((f) => `<li class="${f.active ? "active" : ""}">${f.text}</li>`)
      .join("");

    const hasSale = Number(plan.salePrice) > 0 && plan.salePrice < plan.price;

    const priceHtml = hasSale
      ? `
          ${plan.isSale ? `<div class="pricing-badge">SALE</div>` : ""}
          <div class="price-wrapper">
            <div class="price-line">
              <span class="currency">$</span>
              <span class="price-old">${plan.price}</span>
              <span class="price-new">${plan.salePrice}</span>
            </div>
            <span class="period">${plan.period}</span>
          </div>
        `
      : `
          <div class="price-wrapper">
            <span class="currency">$</span>
            <span class="price">${plan.price}</span>
            <span class="period">${plan.period}</span>
          </div>
        `;

    card.innerHTML = `
      <div class="pricing-header">
        <h4 class="pricing-title">${plan.title}</h4>
      </div>
      <div class="pricing-body">
        ${priceHtml}
        <ul class="list">${listHtml}</ul>
      </div>
      <div class="pricing-footer">
        <a href="#contact-us" class="main-button buy-now">Buy Now</a>
      </div>
    `;

    pricingGrid.appendChild(card);
  });
}

/* =========================
   9.1) DEAL TIMER (5d 6h 15m from page load)
========================= */
function initDealTimer() {
  const el = document.getElementById("deal-timer");
  if (!el) return;

  // Start duration: 5 days, 6 hours, 15 minutes
  const totalSeconds = (5 * 24 * 3600) + (6 * 3600) + (15 * 60);
  let remaining = totalSeconds;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function render() {
    if (remaining <= 0) {
      el.innerHTML = `⏳ Deal expired.`;
      return false;
    }

    const days = Math.floor(remaining / (24 * 3600));
    const hours = Math.floor((remaining % (24 * 3600)) / 3600);
    const mins = Math.floor((remaining % 3600) / 60);
    const secs = remaining % 60;

    el.innerHTML = `🔥 <strong>Standard</strong> deal ends in: ${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
    return true;
  }

  render();
  const t = setInterval(() => {
    remaining -= 1;
    const ok = render();
    if (!ok) clearInterval(t);
  }, 1000);
}

/* =========================
   10) BLOG – DYNAMIC CARDS
========================= */
function initBlog() {
  const blogContainer = document.querySelector(".blog-list");
  if (!blogContainer) return;

  const blogData = [
    {
      title: "5 Ways to Boost Your Brand Awareness",
      date: "2026-01-15",
      tag: "Branding",
      img: "assets/images/blog1.jpg",
      excerpt: "Brand awareness isn’t about being loud — it’s about being consistent. Here are 5 practical moves you can apply this week.",
      full: "Start by standardizing your visual identity across all channels (logo usage, fonts, colors and tone of voice). Build a repeatable content rhythm (education, proof, personality). Use micro-collaborations with niche creators, amplify social proof, and measure branded search + returning visitors."
    },
    {
      title: "Event Marketing: What Actually Works in 2026",
      date: "2026-01-18",
      tag: "Events",
      img: "assets/images/blog2.jpg",
      excerpt: "Events can be expensive — unless you design them as a funnel. Turn one event into weeks of content and leads.",
      full: "Define personas and one clear offer (audit/consult/demo). Capture content intentionally. Follow up within 24h with recap + next step. Repurpose into a series and track qualified leads + booked calls."
    },
    {
      title: "PR & Media: Credibility That Converts",
      date: "2026-01-22",
      tag: "PR",
      img: "assets/images/blog3.jpg",
      excerpt: "PR isn’t only for big brands. Smart media positioning increases trust — and trust increases conversion.",
      full: "Build a media kit and pitch outlets with a newsworthy angle. Use data and insights. Once you get coverage, place it on homepage/pricing/proposals/ads to reduce purchase anxiety."
    }
  ];

  blogContainer.innerHTML = "";

  blogData.forEach((post, i) => {
    const d = new Date(post.date);
    const niceDate = isNaN(d.getTime())
      ? post.date
      : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

    const article = document.createElement("article");
    article.className = "blog-card";
    article.innerHTML = `
      <div class="blog-img">
        <img src="${post.img}" alt="${post.title}">
      </div>
      <div class="blog-content">
        <div class="blog-meta">
          <span>${post.tag}</span>
          <time datetime="${post.date}">${niceDate}</time>
        </div>
        <h3 class="blog-title">${post.title}</h3>
        <p class="blog-excerpt">${post.excerpt}</p>
        <p class="blog-full" id="blog-full-${i}" style="display:none">${post.full}</p>
        <div class="blog-actions">
          <button class="main-button" type="button" data-target="blog-full-${i}">Read More</button>
        </div>
      </div>
    `;
    blogContainer.appendChild(article);
  });

  if (!blogContainer.dataset.bound) {
    blogContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-target]");
      if (!btn) return;

      const id = btn.getAttribute("data-target");
      const full = document.getElementById(id);
      if (!full) return;

      const isOpen = full.style.display !== "none";
      full.style.display = isOpen ? "none" : "block";
      btn.textContent = isOpen ? "Read More" : "Show Less";
    });
    blogContainer.dataset.bound = "1";
  }
}
/* =========================
   11) CONTACT (dynamic render)
========================= */
function ensureContactFormExists() {
  const section = document.getElementById("contact-us");
  if (!section) return;

  // ako već postoji forma (npr. statična), ne diraj
  const existing = section.querySelector("form.contact-form");
  if (existing) return;

  const mount = document.getElementById("contact-form-mount");
  if (!mount) {
    console.warn(
      "❌ Contact form not found. Add static <form class='contact-form'> OR add <div id='contact-form-mount'></div> inside #contact-us."
    );
    return;
  }

  mount.innerHTML = `
    <form class="contact-form contact-form--clean" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="name">First Name</label>
          <input id="name" type="text" name="name" placeholder="e.g. Anja" />
          <small class="error-text" data-for="name"></small>
        </div>

        <div class="field">
          <label for="lastname">Last Name</label>
          <input id="lastname" type="text" name="lastname" placeholder="e.g. Kovačević" />
          <small class="error-text" data-for="lastname"></small>
        </div>

        <div class="field">
          <label for="email">Email Address</label>
          <input id="email" type="email" name="email" placeholder="e.g. anja@mail.com" />
          <small class="error-text" data-for="email"></small>
        </div>
      </div>

      <div class="field">
        <label class="label-block">Choose a package</label>

        <div class="radio-cards">
          <label class="radio-card">
            <input type="radio" name="package" value="basic">
            <span class="box">Basic</span>
          </label>

          <label class="radio-card">
            <input type="radio" name="package" value="standard">
            <span class="box">Standard</span>
          </label>

          <label class="radio-card">
            <input type="radio" name="package" value="premium">
            <span class="box">Premium</span>
          </label>
        </div>

        <small class="error-text" data-for="package"></small>
      </div>

      <div class="field">
        <label for="message">Message</label>
        <textarea id="message" name="message" rows="6" placeholder="Write your message..."></textarea>
        <small class="error-text" data-for="message"></small>
      </div>

      <!-- ✅ AGREEMENT (dynamic) -->
      <div class="field field-consent">
        <label class="check" for="agree">
          <input id="agree" type="checkbox" name="agree">
          <span>
            I agree with
            Terms
          </span>
        </label>
        <small class="error-text" data-for="agree"></small>
      </div>

      <div class="actions">
        <button type="submit" class="main-button">Send Message</button>
        <div id="form-messages" class="form-messages" aria-live="polite"></div>
      </div>
    </form>
  `;
}

/* =========================
   12) CONTACT – VALIDATION
========================= */
function initContactForm() {
  const section = document.getElementById("contact-us");
  if (!section) return;

  const form = section.querySelector("form.contact-form");
  const messages = section.querySelector("#form-messages");
  if (!form || !messages) return;

  function field(n) {
    return form.querySelector(`[name="${n}"]`);
  }

  function setError(n, msg) {
    const el = field(n);
    const holder = form.querySelector(`.error-text[data-for="${n}"]`);
    if (holder) holder.textContent = msg || "";
    if (el) el.classList.toggle("error", !!msg);
  }

  function clearAll() {
    form.querySelectorAll(".error-text").forEach((e) => (e.textContent = ""));
    form.querySelectorAll(".error").forEach((e) => e.classList.remove("error"));
  }

  function show(ok, text) {
    messages.innerHTML = `<p class="${ok ? "msg-ok" : "msg-bad"}">${text}</p>`;
  }

  // spreči duplo bindovanje
  if (form.dataset.bound) return;
  form.dataset.bound = "1";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAll();
    messages.innerHTML = "";

    const first = (field("name")?.value || "").trim();
    const last = (field("lastname")?.value || "").trim();
    const email = (field("email")?.value || "").trim();
    const msg = (field("message")?.value || "").trim();
    const pack = form.querySelector(`input[name="package"]:checked`);
    const agree = !!field("agree")?.checked;

    const nameRegex = /^[A-ZČĆŠĐŽ][a-zčćšđž]{2,}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let bad = false;

    if (!nameRegex.test(first)) { setError("name", "Min 3 letters, starts uppercase."); bad = true; }
    if (!nameRegex.test(last))  { setError("lastname", "Min 3 letters, starts uppercase."); bad = true; }
    if (!emailRegex.test(email)){ setError("email", "Enter a valid email address."); bad = true; }
    if (!pack)                  { setError("package", "Select a package."); bad = true; }
    if (msg.length < 10)        { setError("message", "Message must have at least 10 characters."); bad = true; }
    if (!agree)                 { setError("agree", "You must agree with Terms."); bad = true; }

    if (bad) {
      show(false, "Please fix the highlighted fields.");
      return;
    }

    show(true, "✅ Successfully sent!");
    form.reset();
  });
}

/* =========================
   13) FOOTER – DYNAMIC INJECT
========================= */
function initFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  const footerNav = [
    { label: "Home", href: "index.html#welcome" },
    { label: "Services", href: "index.html#services" },
    { label: "Team", href: "index.html#team" },
    { label: "Pricing", href: "index.html#pricing" },
    { label: "Blog", href: "index.html#blog" },
    { label: "Contact", href: "index.html#contact-us" },
    { label: "Author", href: "author.html" }
  ];

  const social = [
    { href: "https://www.facebook.com/", icon: "fa-facebook", label: "Facebook" },
    { href: "https://x.com/", icon: "fa-twitter", label: "X" },
    { href: "https://rs.linkedin.com/", icon: "fa-linkedin", label: "LinkedIn" },
    { href: "https://www.instagram.com/", icon: "fa-instagram", label: "Instagram" }
  ];

  mount.innerHTML = `
    <footer>
      <div class="container">
        <div class="footer-top">

          <nav class="footer-left" aria-label="Footer navigation">
            <ul class="footer-nav">
              ${footerNav.map(i => `<li><a href="${i.href}">${i.label}</a></li>`).join("")}
            </ul>
          </nav>

          <div class="footer-center">
            <ul class="social">
              ${social.map(s => `
                <li>
                  <a href="${s.href}" target="_blank" rel="noopener" aria-label="${s.label}">
                    <i class="fa ${s.icon}"></i>
                  </a>
                </li>
              `).join("")}
            </ul>
          </div>

          <div class="footer-right">
            <div class="footer-location">
              <i class="fa fa-map-marker"></i>
              <span>Zdravka Čelara 16, Beograd</span>
            </div>
          </div>

        </div>

        <div class="footer-line"></div>

        <div class="copyright">
          &copy; 2026 MARKETINGPRO. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  `;
}
