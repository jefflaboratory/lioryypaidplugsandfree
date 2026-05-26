/**
 * LIORYY PORTFOLIO — script.js
 * Hypixel-inspired Futuristic Portfolio
 * All data stored in localStorage, no backend, no frameworks.
 */

// ============================================================
// DEFAULT DATA
// ============================================================
const DEFAULT_DATA = {
  name: "Lioryy",
  title: "Professional Minecraft Plugin Developer",
  subtitle: "Building advanced Minecraft server systems, optimized plugins, cross-platform solutions, and Hypixel-style gameplay experiences.",
  about: "Hello, my name is Lioryy. I am a professional Minecraft plugin developer specialized in custom server systems, high-performance Minecraft plugins, gameplay mechanics, networking systems, and scalable multiplayer infrastructure. I focus on creating premium server experiences inspired by large Minecraft networks like Hypixel.",
  avatar: "https://mc-heads.net/avatar/Lioryy/128",
  stats: { plugins: 50, years: 5, servers: 20 },
  skills: [
    "Java","Minecraft Plugins","Spigot API","Paper API","Bukkit",
    "Velocity","BungeeCord","Redis","MySQL","MongoDB",
    "Docker","Linux","Server Optimization","Networking Systems"
  ],
  hobbies: [
    "Gaming","Coding","Minecraft Building","Reverse Engineering",
    "Exploring New Technologies","UI/UX Design"
  ],
  projects: [
    {
      id: 1,
      title: "GeyserMC Inspired Crossplay System",
      desc: "A full cross-platform compatibility layer allowing Bedrock and Java players to play together seamlessly on the same server network.",
      tech: "Java, Geyser, Floodgate, Velocity",
      github: "https://github.com/Lioryy",
      status: "active",
      screenshot: ""
    },
    {
      id: 2,
      title: "Multiverse Core Style World Manager",
      desc: "Advanced world management plugin supporting dynamic world creation, per-world settings, portals, and world templates.",
      tech: "Java, Spigot API, Paper API, YAML",
      github: "https://github.com/Lioryy",
      status: "completed",
      screenshot: ""
    },
    {
      id: 3,
      title: "Hypixel Style Minigame Framework",
      desc: "Modular minigame framework inspired by Hypixel's architecture. Supports lobbies, queues, arenas, scoreboards, and custom game modes.",
      tech: "Java, Paper API, Redis, MySQL",
      github: "https://github.com/Lioryy",
      status: "wip",
      screenshot: ""
    },
    {
      id: 4,
      title: "Advanced Proxy Network System",
      desc: "High-performance proxy network system built on Velocity with custom load balancing, player routing, and cross-server messaging.",
      tech: "Java, Velocity, BungeeCord, Redis, MongoDB",
      github: "https://github.com/Lioryy",
      status: "active",
      screenshot: ""
    }
  ],
  minecraft: [
    { id: 1, icon: "🎮", title: "Custom Minigame Systems", desc: "Designed and built full minigame systems including BedWars, SkyWars, and custom game modes with queue systems and leaderboards." },
    { id: 2, icon: "⚡", title: "Server Optimization", desc: "Profiled and optimized servers to handle thousands of concurrent players with minimal TPS drops and memory usage." },
    { id: 3, icon: "🌐", title: "Cross-platform Compatibility", desc: "Implemented Bedrock/Java crossplay using GeyserMC and Floodgate for seamless multi-platform experiences." },
    { id: 4, icon: "🏆", title: "Hypixel-style Mechanics", desc: "Recreated and extended Hypixel-inspired gameplay mechanics including cosmetics, ranks, and progression systems." },
    { id: 5, icon: "🔗", title: "Proxy & Network Systems", desc: "Built scalable proxy networks using Velocity and BungeeCord with custom load balancing and server management." },
    { id: 6, icon: "🗄", title: "Database Integration", desc: "Integrated Redis, MySQL, and MongoDB for player data persistence, caching, and real-time cross-server communication." }
  ],
  contact: {
    email: "originalwaspjeff@gmail.com",
    discord: "lioryy",
    github: "https://github.com/Lioryy",
    youtube: "",
    website: ""
  },
  theme: {
    color1: "#00f5ff",
    color2: "#a855f7",
    color3: "#3b82f6",
    bgColor: "#050a1a"
  }
};

// ============================================================
// STATE — load from localStorage or use defaults
// ============================================================
function loadData() {
  try {
    const saved = localStorage.getItem("portfolio_data");
    if (saved) return JSON.parse(saved);
  } catch (e) { /* ignore */ }
  return JSON.parse(JSON.stringify(DEFAULT_DATA)); // deep clone
}

function saveData(data) {
  localStorage.setItem("portfolio_data", JSON.stringify(data));
}

let DATA = loadData();

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function showToast(msg, duration = 2800) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), duration);
}

// ============================================================
// PARTICLE BACKGROUND
// ============================================================
(function initParticles() {
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  // Create particles
  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? "0,245,255" : "168,85,247"
    };
  }

  for (let i = 0; i < 80; i++) particles.push(createParticle());

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
    });
    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,255,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

// ============================================================
// CUSTOM CURSOR
// ============================================================
(function initCursor() {
  const cursor = document.getElementById("cursorGlow");
  document.addEventListener("mousemove", e => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });
  document.addEventListener("mousedown", () => {
    cursor.style.width = "40px";
    cursor.style.height = "40px";
  });
  document.addEventListener("mouseup", () => {
    cursor.style.width = "24px";
    cursor.style.height = "24px";
  });
})();

// ============================================================
// TYPING ANIMATION
// ============================================================
function initTyping(text) {
  const el = document.getElementById("heroSubtitle");
  el.innerHTML = "";
  let i = 0;
  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";
  el.appendChild(cursor);

  function type() {
    if (i < text.length) {
      el.insertBefore(document.createTextNode(text[i]), cursor);
      i++;
      setTimeout(type, 38);
    }
  }
  type();
}

// ============================================================
// ANIMATED COUNTERS
// ============================================================
function animateCounters() {
  document.querySelectorAll(".stat-num").forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 40);
  });
}

// ============================================================
// SCROLL REVEAL
// ============================================================
function initScrollReveal() {
  const revealEls = document.querySelectorAll(
    ".section-header, .about-grid, .skill-card, .project-card, .mc-card, .hobby-tag, .contact-card, .stat-card"
  );
  revealEls.forEach(el => el.classList.add("reveal"));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
}

// ============================================================
// ACTIVE NAV LINK ON SCROLL
// ============================================================
function initNavHighlight() {
  const sections = document.querySelectorAll("section[id]");
  const links = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
    });
    links.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
  }, { passive: true });
}

// ============================================================
// NAVBAR SCROLL EFFECT
// ============================================================
window.addEventListener("scroll", () => {
  const nav = document.getElementById("navbar");
  nav.style.background = window.scrollY > 50
    ? "rgba(5,10,26,0.97)"
    : "rgba(5,10,26,0.85)";
}, { passive: true });

// ============================================================
// MOBILE SIDEBAR
// ============================================================
function initSidebar() {
  const hamburger = document.getElementById("hamburger");
  const sidebar = document.getElementById("mobileSidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const closeBtn = document.getElementById("sidebarClose");

  function open() { sidebar.classList.add("open"); overlay.classList.add("open"); }
  function close() { sidebar.classList.remove("open"); overlay.classList.remove("open"); }

  hamburger.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", close);
  sidebar.querySelectorAll(".nav-link").forEach(l => l.addEventListener("click", close));
}

// ============================================================
// THEME TOGGLE (Dark / Light)
// ============================================================
function initThemeToggle() {
  const btn = document.getElementById("themeToggle");
  const html = document.documentElement;
  const saved = localStorage.getItem("portfolio_theme");
  if (saved) html.setAttribute("data-theme", saved);

  btn.addEventListener("click", () => {
    const current = html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("portfolio_theme", next);
    btn.textContent = next === "dark" ? "☀" : "🌙";
  });
}

// ============================================================
// APPLY CUSTOM THEME COLORS
// ============================================================
function applyThemeColors(theme) {
  const root = document.documentElement;
  root.style.setProperty("--cyan", theme.color1);
  root.style.setProperty("--purple", theme.color2);
  root.style.setProperty("--blue", theme.color3);
  root.style.setProperty("--bg", theme.bgColor);
  // Recalculate glow vars
  root.style.setProperty("--glow-cyan", `0 0 20px ${theme.color1}66`);
  root.style.setProperty("--glow-purple", `0 0 20px ${theme.color2}66`);
  root.style.setProperty("--glow-blue", `0 0 20px ${theme.color3}66`);
}

// ============================================================
// RENDER FUNCTIONS
// ============================================================

/** Render hero section */
function renderHero() {
  document.getElementById("heroName").textContent = DATA.name;
  document.getElementById("heroTitle").textContent = DATA.title;
  document.getElementById("heroAvatar").src = DATA.avatar;
  document.getElementById("aboutAvatar").src = DATA.avatar;
  document.getElementById("navName").textContent = DATA.name;
  document.getElementById("footerName").textContent = DATA.name;

  // Update stat targets
  const statNums = document.querySelectorAll(".stat-num");
  if (statNums[0]) statNums[0].dataset.target = DATA.stats.plugins;
  if (statNums[1]) statNums[1].dataset.target = DATA.stats.years;
  if (statNums[2]) statNums[2].dataset.target = DATA.stats.servers;

  initTyping(DATA.subtitle);
}

/** Render about section */
function renderAbout() {
  document.getElementById("aboutText").textContent = DATA.about;
}

/** Render skills */
function renderSkills() {
  const grid = document.getElementById("skillsGrid");
  grid.innerHTML = "";
  DATA.skills.forEach(skill => {
    const card = document.createElement("div");
    card.className = "skill-card reveal";
    card.textContent = skill;
    grid.appendChild(card);
  });
}

/** Render projects */
function renderProjects() {
  const grid = document.getElementById("projectsGrid");
  grid.innerHTML = "";
  DATA.projects.forEach(proj => {
    const card = document.createElement("div");
    card.className = "project-card reveal";

    // Screenshot or placeholder
    let imgHtml = "";
    if (proj.screenshot) {
      imgHtml = `<img class="project-img" src="${escHtml(proj.screenshot)}" alt="${escHtml(proj.title)}" onerror="this.style.display='none'" />`;
    } else {
      imgHtml = `<div class="project-img-placeholder">🔌</div>`;
    }

    // Status badge class
    const statusClass = {
      active: "status-active",
      wip: "status-wip",
      completed: "status-completed",
      archived: "status-archived"
    }[proj.status] || "status-active";

    const statusLabel = {
      active: "Active",
      wip: "In Progress",
      completed: "Completed",
      archived: "Archived"
    }[proj.status] || proj.status;

    // Tech tags
    const techTags = proj.tech.split(",").map(t =>
      `<span class="tech-tag">${escHtml(t.trim())}</span>`
    ).join("");

    card.innerHTML = `
      ${imgHtml}
      <div class="project-body">
        <div class="project-header">
          <span class="project-title">${escHtml(proj.title)}</span>
          <span class="project-status ${statusClass}">${statusLabel}</span>
        </div>
        <p class="project-desc">${escHtml(proj.desc)}</p>
        <div class="project-tech">${techTags}</div>
        ${proj.github ? `<a class="project-link" href="${escHtml(proj.github)}" target="_blank" rel="noopener">⬡ GitHub →</a>` : ""}
      </div>
    `;
    grid.appendChild(card);
  });
}

/** Render Minecraft experience cards */
function renderMinecraft() {
  const grid = document.getElementById("mcGrid");
  grid.innerHTML = "";
  DATA.minecraft.forEach(card => {
    const el = document.createElement("div");
    el.className = "mc-card reveal";
    el.innerHTML = `
      <span class="mc-icon">${escHtml(card.icon)}</span>
      <div class="mc-title">${escHtml(card.title)}</div>
      <div class="mc-desc">${escHtml(card.desc)}</div>
    `;
    grid.appendChild(el);
  });
}

/** Render hobbies */
function renderHobbies() {
  const wrap = document.getElementById("hobbiesWrap");
  wrap.innerHTML = "";
  DATA.hobbies.forEach(hobby => {
    const tag = document.createElement("div");
    tag.className = "hobby-tag reveal";
    tag.textContent = hobby;
    wrap.appendChild(tag);
  });
}

/** Render contact */
function renderContact() {
  const grid = document.getElementById("contactGrid");
  grid.innerHTML = "";
  const items = [
    { icon: "✉", label: "Email", value: DATA.contact.email, href: `mailto:${DATA.contact.email}` },
    { icon: "💬", label: "Discord", value: DATA.contact.discord, href: null },
    { icon: "🐙", label: "GitHub", value: DATA.contact.github, href: DATA.contact.github },
    { icon: "▶", label: "YouTube", value: DATA.contact.youtube, href: DATA.contact.youtube },
    { icon: "🌐", label: "Website", value: DATA.contact.website, href: DATA.contact.website }
  ];
  items.forEach(item => {
    if (!item.value) return;
    const card = document.createElement("div");
    card.className = "contact-card reveal";
    card.innerHTML = `
      <span class="contact-icon">${item.icon}</span>
      <div class="contact-label">${item.label}</div>
      <div class="contact-value">${escHtml(item.value)}</div>
    `;
    if (item.href) {
      card.style.cursor = "pointer";
      card.addEventListener("click", () => window.open(item.href, "_blank", "noopener"));
    }
    grid.appendChild(card);
  });
}

/** Escape HTML to prevent XSS */
function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Render everything */
function renderAll() {
  renderHero();
  renderAbout();
  renderSkills();
  renderProjects();
  renderMinecraft();
  renderHobbies();
  renderContact();
  initScrollReveal();
  animateCounters();
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================

function initDashboard() {
  const editToggle = document.getElementById("editToggle");
  const overlay = document.getElementById("dashboardOverlay");
  const dashboard = document.getElementById("dashboard");
  const dashClose = document.getElementById("dashClose");

  function openDash() {
    overlay.classList.add("open");
    dashboard.classList.add("open");
    populateDashboard();
  }
  function closeDash() {
    overlay.classList.remove("open");
    dashboard.classList.remove("open");
  }

  editToggle.addEventListener("click", openDash);
  dashClose.addEventListener("click", closeDash);
  overlay.addEventListener("click", closeDash);

  // Tab switching
  document.querySelectorAll(".dash-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".dash-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".dash-panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
    });
  });

  // Save all
  document.getElementById("saveAllBtn").addEventListener("click", () => {
    collectDashboardData();
    saveData(DATA);
    renderAll();
    showToast("✅ Portfolio saved successfully!");
  });

  // Theme apply
  document.getElementById("applyThemeBtn").addEventListener("click", () => {
    DATA.theme.color1 = document.getElementById("d-color1").value;
    DATA.theme.color2 = document.getElementById("d-color2").value;
    DATA.theme.color3 = document.getElementById("d-color3").value;
    DATA.theme.bgColor = document.getElementById("d-bgColor").value;
    applyThemeColors(DATA.theme);
    showToast("🎨 Theme applied!");
  });

  // Export JSON
  document.getElementById("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("⬇ Data exported!");
  });

  // Import JSON
  document.getElementById("importFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        DATA = imported;
        saveData(DATA);
        renderAll();
        populateDashboard();
        showToast("⬆ Data imported successfully!");
      } catch {
        showToast("❌ Invalid JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // Reset
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all portfolio data to defaults? This cannot be undone.")) {
      DATA = JSON.parse(JSON.stringify(DEFAULT_DATA));
      saveData(DATA);
      renderAll();
      populateDashboard();
      applyThemeColors(DATA.theme);
      showToast("↺ Reset to defaults!");
    }
  });

  // Add skill
  document.getElementById("addSkillBtn").addEventListener("click", () => {
    const input = document.getElementById("newSkill");
    const val = input.value.trim();
    if (!val) return;
    DATA.skills.push(val);
    input.value = "";
    renderSkillsList();
  });

  // Add hobby
  document.getElementById("addHobbyBtn").addEventListener("click", () => {
    const input = document.getElementById("newHobby");
    const val = input.value.trim();
    if (!val) return;
    DATA.hobbies.push(val);
    input.value = "";
    renderHobbiesList();
  });

  // Add project
  document.getElementById("addProjectBtn").addEventListener("click", () => {
    DATA.projects.push({
      id: Date.now(),
      title: "New Project",
      desc: "Project description",
      tech: "Java",
      github: "",
      status: "active",
      screenshot: ""
    });
    renderProjectsList();
  });

  // Add MC card
  document.getElementById("addMcBtn").addEventListener("click", () => {
    DATA.minecraft.push({
      id: Date.now(),
      icon: "⭐",
      title: "New Experience",
      desc: "Description of this experience."
    });
    renderMcList();
  });
}

/** Populate all dashboard fields from DATA */
function populateDashboard() {
  document.getElementById("d-name").value = DATA.name;
  document.getElementById("d-title").value = DATA.title;
  document.getElementById("d-subtitle").value = DATA.subtitle;
  document.getElementById("d-about").value = DATA.about;
  document.getElementById("d-avatar").value = DATA.avatar;
  document.getElementById("d-stat1").value = DATA.stats.plugins;
  document.getElementById("d-stat2").value = DATA.stats.years;
  document.getElementById("d-stat3").value = DATA.stats.servers;

  document.getElementById("d-email").value = DATA.contact.email;
  document.getElementById("d-discord").value = DATA.contact.discord;
  document.getElementById("d-github").value = DATA.contact.github;
  document.getElementById("d-youtube").value = DATA.contact.youtube;
  document.getElementById("d-website").value = DATA.contact.website;

  document.getElementById("d-color1").value = DATA.theme.color1;
  document.getElementById("d-color2").value = DATA.theme.color2;
  document.getElementById("d-color3").value = DATA.theme.color3;
  document.getElementById("d-bgColor").value = DATA.theme.bgColor;

  renderSkillsList();
  renderHobbiesList();
  renderProjectsList();
  renderMcList();
}

/** Collect general/contact fields back into DATA */
function collectDashboardData() {
  DATA.name = document.getElementById("d-name").value.trim() || DATA.name;
  DATA.title = document.getElementById("d-title").value.trim() || DATA.title;
  DATA.subtitle = document.getElementById("d-subtitle").value.trim() || DATA.subtitle;
  DATA.about = document.getElementById("d-about").value.trim() || DATA.about;
  DATA.avatar = document.getElementById("d-avatar").value.trim() || DATA.avatar;
  DATA.stats.plugins = parseInt(document.getElementById("d-stat1").value) || DATA.stats.plugins;
  DATA.stats.years = parseInt(document.getElementById("d-stat2").value) || DATA.stats.years;
  DATA.stats.servers = parseInt(document.getElementById("d-stat3").value) || DATA.stats.servers;

  DATA.contact.email = document.getElementById("d-email").value.trim();
  DATA.contact.discord = document.getElementById("d-discord").value.trim();
  DATA.contact.github = document.getElementById("d-github").value.trim();
  DATA.contact.youtube = document.getElementById("d-youtube").value.trim();
  DATA.contact.website = document.getElementById("d-website").value.trim();

  // Skills collected live via renderSkillsList inputs
  DATA.skills = Array.from(document.querySelectorAll("#skillsList .dash-item input"))
    .map(i => i.value.trim()).filter(Boolean);

  // Hobbies collected live
  DATA.hobbies = Array.from(document.querySelectorAll("#hobbiesList .dash-item input"))
    .map(i => i.value.trim()).filter(Boolean);

  // Projects collected live
  collectProjectsData();

  // MC cards collected live
  collectMcData();
}

// ---- Dashboard list renderers ----

function renderSkillsList() {
  const list = document.getElementById("skillsList");
  list.innerHTML = "";
  DATA.skills.forEach((skill, idx) => {
    const row = document.createElement("div");
    row.className = "dash-item";
    row.innerHTML = `
      <input type="text" value="${escHtml(skill)}" data-idx="${idx}" />
      <button class="dash-item-del" data-idx="${idx}">✕</button>
    `;
    row.querySelector(".dash-item-del").addEventListener("click", () => {
      DATA.skills.splice(idx, 1);
      renderSkillsList();
    });
    list.appendChild(row);
  });
}

function renderHobbiesList() {
  const list = document.getElementById("hobbiesList");
  list.innerHTML = "";
  DATA.hobbies.forEach((hobby, idx) => {
    const row = document.createElement("div");
    row.className = "dash-item";
    row.innerHTML = `
      <input type="text" value="${escHtml(hobby)}" data-idx="${idx}" />
      <button class="dash-item-del" data-idx="${idx}">✕</button>
    `;
    row.querySelector(".dash-item-del").addEventListener("click", () => {
      DATA.hobbies.splice(idx, 1);
      renderHobbiesList();
    });
    list.appendChild(row);
  });
}

function renderProjectsList() {
  const list = document.getElementById("projectsList");
  list.innerHTML = "";
  DATA.projects.forEach((proj, idx) => {
    const editor = document.createElement("div");
    editor.className = "project-editor";
    editor.dataset.idx = idx;
    editor.innerHTML = `
      <label>Title</label>
      <input type="text" class="pe-title" value="${escHtml(proj.title)}" />
      <label>Description</label>
      <textarea class="pe-desc" rows="2">${escHtml(proj.desc)}</textarea>
      <label>Technologies (comma separated)</label>
      <input type="text" class="pe-tech" value="${escHtml(proj.tech)}" />
      <label>GitHub URL</label>
      <input type="text" class="pe-github" value="${escHtml(proj.github)}" />
      <label>Screenshot URL (optional)</label>
      <input type="text" class="pe-screenshot" value="${escHtml(proj.screenshot)}" />
      <label>Status</label>
      <select class="pe-status">
        <option value="active" ${proj.status === "active" ? "selected" : ""}>Active</option>
        <option value="wip" ${proj.status === "wip" ? "selected" : ""}>In Progress</option>
        <option value="completed" ${proj.status === "completed" ? "selected" : ""}>Completed</option>
        <option value="archived" ${proj.status === "archived" ? "selected" : ""}>Archived</option>
      </select>
      <button class="editor-del-btn">🗑 Remove Project</button>
    `;
    editor.querySelector(".editor-del-btn").addEventListener("click", () => {
      DATA.projects.splice(idx, 1);
      renderProjectsList();
    });
    list.appendChild(editor);
  });
}

function collectProjectsData() {
  const editors = document.querySelectorAll("#projectsList .project-editor");
  DATA.projects = Array.from(editors).map((ed, idx) => ({
    id: DATA.projects[idx]?.id || Date.now() + idx,
    title: ed.querySelector(".pe-title").value.trim(),
    desc: ed.querySelector(".pe-desc").value.trim(),
    tech: ed.querySelector(".pe-tech").value.trim(),
    github: ed.querySelector(".pe-github").value.trim(),
    screenshot: ed.querySelector(".pe-screenshot").value.trim(),
    status: ed.querySelector(".pe-status").value
  }));
}

function renderMcList() {
  const list = document.getElementById("mcList");
  list.innerHTML = "";
  DATA.minecraft.forEach((card, idx) => {
    const editor = document.createElement("div");
    editor.className = "mc-editor";
    editor.dataset.idx = idx;
    editor.innerHTML = `
      <label>Icon (emoji)</label>
      <input type="text" class="mc-icon-input" value="${escHtml(card.icon)}" maxlength="4" />
      <label>Title</label>
      <input type="text" class="mc-title-input" value="${escHtml(card.title)}" />
      <label>Description</label>
      <textarea class="mc-desc-input" rows="2">${escHtml(card.desc)}</textarea>
      <button class="editor-del-btn">🗑 Remove Card</button>
    `;
    editor.querySelector(".editor-del-btn").addEventListener("click", () => {
      DATA.minecraft.splice(idx, 1);
      renderMcList();
    });
    list.appendChild(editor);
  });
}

function collectMcData() {
  const editors = document.querySelectorAll("#mcList .mc-editor");
  DATA.minecraft = Array.from(editors).map((ed, idx) => ({
    id: DATA.minecraft[idx]?.id || Date.now() + idx,
    icon: ed.querySelector(".mc-icon-input").value.trim() || "⭐",
    title: ed.querySelector(".mc-title-input").value.trim(),
    desc: ed.querySelector(".mc-desc-input").value.trim()
  }));
}

// ============================================================
// SMOOTH SCROLL for nav links
// ============================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

// ============================================================
// INIT — run everything on DOMContentLoaded
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  // Apply saved theme colors
  applyThemeColors(DATA.theme);

  // Render all sections
  renderAll();

  // Init features
  initThemeToggle();
  initSidebar();
  initNavHighlight();
  initSmoothScroll();
  initDashboard();

  // Animate counters after a short delay
  setTimeout(animateCounters, 600);

  console.log(
    "%c⚡ Lioryy Portfolio Loaded",
    "color:#00f5ff;font-size:16px;font-weight:bold;background:#050a1a;padding:8px 16px;border-radius:6px;"
  );
});
