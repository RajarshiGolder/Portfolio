/**
 * Portfolio Public Content Renderer
 *
 * Fetches the single Firestore document `portfolio/content`, merges it with
 * DEFAULT_CONTENT for graceful fallback, and renders the active page.
 */

import { CONTENT_DOC_REF, getDoc } from "./firebase-config.js";
import { mergeWithDefaults } from "./default-content.js";

/**
 * Extracts a clean YouTube embed URL from common YouTube link formats.
 * @param {string} url
 * @returns {string}
 */
function toYouTubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url.trim());
    let videoId = "";

    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.replace("/", "");
    } else if (parsed.pathname.startsWith("/embed/")) {
      videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
    } else if (parsed.pathname.startsWith("/shorts/")) {
      videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
    } else {
      videoId = parsed.searchParams.get("v") || "";
    }

    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  } catch {
    return url;
  }
}

/**
 * Loads portfolio content from Firestore with fallback to DEFAULT_CONTENT.
 */
async function fetchPortfolioContent() {
  try {
    const snapshot = await getDoc(CONTENT_DOC_REF);
    if (snapshot.exists()) {
      return mergeWithDefaults(snapshot.data());
    }
  } catch (err) {
    console.warn("Could not fetch Firestore portfolio/content; using defaults.", err);
  }
  return mergeWithDefaults(null);
}

/**
 * Renders shared header branding and "Stay in Touch" footer across pages.
 * @param {ReturnType<typeof mergeWithDefaults>} data
 */
function renderSharedChrome(data) {
  const { general } = data;

  const monogramEl = document.getElementById("brand-monogram");
  const siteTitleEl = document.getElementById("brand-title");
  if (monogramEl) monogramEl.textContent = general.monogram || "P";
  if (siteTitleEl) siteTitleEl.textContent = general.siteTitle || "Portfolio";

  const footerHeadingEl = document.getElementById("footer-heading");
  const copyrightEl = document.getElementById("footer-copyright");
  if (footerHeadingEl) footerHeadingEl.textContent = general.footerHeading || "Stay in Touch";
  if (copyrightEl) copyrightEl.textContent = general.copyrightText || "";

  const phoneLink = document.getElementById("contact-phone");
  const emailLink = document.getElementById("contact-email");
  const linkedinLink = document.getElementById("contact-linkedin");
  const socialLink = document.getElementById("contact-social");

  if (phoneLink) {
    const phone = general.contact?.phone?.trim();
    if (phone) {
      phoneLink.href = `tel:${phone.replace(/\s+/g, "")}`;
      phoneLink.querySelector("span").textContent = phone;
      phoneLink.classList.remove("hidden");
    } else {
      phoneLink.classList.add("hidden");
    }
  }

  if (emailLink) {
    const email = general.contact?.email?.trim();
    if (email) {
      emailLink.href = `mailto:${email}`;
      emailLink.querySelector("span").textContent = email;
      emailLink.classList.remove("hidden");
    } else {
      emailLink.classList.add("hidden");
    }
  }

  if (linkedinLink) {
    const linkedin = general.contact?.linkedin?.trim();
    if (linkedin) {
      linkedinLink.href = linkedin;
      linkedinLink.classList.remove("hidden");
    } else {
      linkedinLink.classList.add("hidden");
    }
  }

  if (socialLink) {
    const social = general.contact?.githubOrFacebook?.trim();
    if (social) {
      socialLink.href = social;
      const isFacebook = social.toLowerCase().includes("facebook.com");
      socialLink.querySelector("span").textContent = isFacebook ? "Facebook" : "GitHub";
      socialLink.classList.remove("hidden");
    } else {
      socialLink.classList.add("hidden");
    }
  }
}

/**
 * Renders Home page (index.html)
 */
function renderHomePage(data) {
  const { home } = data;
  const photoEl = document.getElementById("hero-photo");
  const greetingEl = document.getElementById("hero-greeting");
  const bioEl = document.getElementById("hero-bio");
  const highlightsHeadingEl = document.getElementById("highlights-heading");
  const highlightsGrid = document.getElementById("highlights-grid");

  if (photoEl && home.profilePhotoUrl) {
    photoEl.src = home.profilePhotoUrl;
    photoEl.alt = `${home.name || "Profile"} photo`;
  }
  if (greetingEl) greetingEl.textContent = `I’m ${home.name || "there"},`;
  if (bioEl) bioEl.textContent = home.bioStatement || "";
  if (highlightsHeadingEl) {
    highlightsHeadingEl.textContent = home.highlightsHeading || "Highlights of My Work";
  }

  if (highlightsGrid) {
    highlightsGrid.innerHTML = "";
    (home.highlights || []).forEach((item) => {
      const card = document.createElement("article");
      card.className = "highlight-card";

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "highlight-media";

      if (item.type === "youtube") {
        const iframe = document.createElement("iframe");
        iframe.src = toYouTubeEmbedUrl(item.mediaUrl);
        iframe.title = item.caption || "Project highlight video";
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        mediaWrap.appendChild(iframe);
      } else {
        const img = document.createElement("img");
        img.src = item.mediaUrl || "";
        img.alt = item.caption || "Work highlight";
        img.loading = "lazy";
        mediaWrap.appendChild(img);
      }

      const caption = document.createElement("p");
      caption.className = "highlight-caption";
      caption.textContent = item.caption || "";

      card.append(mediaWrap, caption);
      highlightsGrid.appendChild(card);
    });
  }
}

/**
 * Renders About page (about.html)
 */
function renderAboutPage(data) {
  const { about } = data;
  const subtitleEl = document.getElementById("about-subtitle");
  const shortBioEl = document.getElementById("about-short-bio");
  const eduList = document.getElementById("education-list");
  const skillsGrid = document.getElementById("skills-grid");
  const langList = document.getElementById("languages-list");

  if (subtitleEl) subtitleEl.textContent = about.pageSubtitle || "";
  if (shortBioEl) shortBioEl.textContent = about.shortBio || "";

  if (eduList) {
    eduList.innerHTML = "";
    (about.education || []).forEach((edu) => {
      const item = document.createElement("article");
      item.className = "education-item";

      const degree = document.createElement("h3");
      degree.className = "education-degree";
      degree.textContent = edu.degree || "";

      const inst = document.createElement("p");
      inst.className = "education-institution";
      inst.textContent = edu.institution || "";

      const meta = document.createElement("div");
      meta.className = "education-meta";

      const dateSpan = document.createElement("span");
      dateSpan.className = "education-date";
      dateSpan.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      `;
      const dateText = document.createElement("span");
      dateText.textContent = edu.dateRange || "";
      dateSpan.appendChild(dateText);

      const gpaSpan = document.createElement("span");
      gpaSpan.className = "education-gpa";
      gpaSpan.textContent = edu.gpa || "";

      meta.append(dateSpan, gpaSpan);
      item.append(degree, inst, meta);
      eduList.appendChild(item);
    });
  }

  if (skillsGrid) {
    skillsGrid.innerHTML = "";
    (about.skills || []).forEach((cat) => {
      const card = document.createElement("div");
      card.className = "skill-category-card";

      const title = document.createElement("h3");
      title.className = "skill-category-title";
      title.textContent = cat.category || "";

      const ul = document.createElement("ul");
      ul.className = "skill-items-list";
      (cat.items || []).forEach((skill) => {
        const li = document.createElement("li");
        li.textContent = skill;
        ul.appendChild(li);
      });

      card.append(title, ul);
      skillsGrid.appendChild(card);
    });
  }

  if (langList) {
    langList.innerHTML = "";
    (about.languages || []).forEach((lang) => {
      const card = document.createElement("div");
      card.className = "language-card";

      const header = document.createElement("div");
      header.className = "language-header";

      const name = document.createElement("span");
      name.className = "language-name";
      name.textContent = lang.name || "";

      const level = document.createElement("span");
      level.className = "language-level";
      level.textContent = lang.level || "";

      header.append(name, level);
      card.appendChild(header);

      if (lang.breakdown) {
        const breakdown = document.createElement("p");
        breakdown.className = "language-breakdown";
        breakdown.textContent = lang.breakdown;
        card.appendChild(breakdown);
      }

      langList.appendChild(card);
    });
  }
}

/**
 * Renders Projects page (projects.html)
 */
function renderProjectsPage(data) {
  const { projects } = data;
  const subtitleEl = document.getElementById("projects-subtitle");
  const mainList = document.getElementById("main-projects-list");
  const upcomingList = document.getElementById("upcoming-projects-list");

  if (subtitleEl) subtitleEl.textContent = projects.pageSubtitle || "";

  if (mainList) {
    mainList.innerHTML = "";
    (projects.mainProjects || []).forEach((proj) => {
      const block = document.createElement("article");
      block.className = "project-block";

      const title = document.createElement("h2");
      title.className = "project-title";
      title.textContent = proj.title || "";

      const overview = document.createElement("p");
      overview.className = "project-overview";
      overview.textContent = proj.overview || "";

      block.append(title, overview);

      if (Array.isArray(proj.subVersions) && proj.subVersions.length > 0) {
        const subGrid = document.createElement("div");
        subGrid.className = "project-subversions";

        proj.subVersions.forEach((sv) => {
          const box = document.createElement("div");
          box.className = "subversion-box";

          const svTitle = document.createElement("h4");
          svTitle.textContent = sv.label || "";

          const svDesc = document.createElement("p");
          svDesc.textContent = sv.description || "";

          box.append(svTitle, svDesc);
          subGrid.appendChild(box);
        });

        block.appendChild(subGrid);
      }

      if (Array.isArray(proj.roleParagraphs) && proj.roleParagraphs.length > 0) {
        const roleHeading = document.createElement("h3");
        roleHeading.className = "project-role-heading";
        roleHeading.textContent = "My Role";

        const roleBody = document.createElement("div");
        roleBody.className = "project-role-body";

        proj.roleParagraphs.forEach((para) => {
          if (!para.trim()) return;
          const p = document.createElement("p");
          p.textContent = para;
          roleBody.appendChild(p);
        });

        block.append(roleHeading, roleBody);
      }

      mainList.appendChild(block);
    });
  }

  if (upcomingList) {
    upcomingList.innerHTML = "";
    (projects.upcomingProjects || []).forEach((up) => {
      const li = document.createElement("li");
      li.className = "upcoming-item";

      const textWrap = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = `${up.title || ""}: `;
      const desc = document.createTextNode(up.description || "");

      textWrap.append(strong, desc);
      li.appendChild(textWrap);
      upcomingList.appendChild(li);
    });
  }
}

/**
 * Renders Career Map page (career.html)
 */
function renderCareerPage(data) {
  const { career } = data;
  const subtitleEl = document.getElementById("career-subtitle");
  const timeline = document.getElementById("career-timeline");

  if (subtitleEl) subtitleEl.textContent = career.pageSubtitle || "";

  if (timeline) {
    timeline.innerHTML = "";
    (career.milestones || []).forEach((node) => {
      const item = document.createElement("article");
      item.className = "career-node";

      const header = document.createElement("div");
      header.className = "career-node-header";

      const role = document.createElement("h2");
      role.className = "career-role";
      role.textContent = node.role || "";

      const period = document.createElement("span");
      period.className = "career-period";
      period.textContent = node.period || "";

      header.append(role, period);

      const org = document.createElement("p");
      org.className = "career-org";
      org.textContent = node.organization || "";

      const desc = document.createElement("p");
      desc.className = "career-desc";
      desc.textContent = node.description || "";

      item.append(header, org, desc);

      if (node.status) {
        const status = document.createElement("span");
        status.className = "career-status";
        status.textContent = `Status: ${node.status}`;
        item.appendChild(status);
      }

      timeline.appendChild(item);
    });
  }
}

/**
 * Bootstraps rendering on page load.
 */
async function initPageRenderer() {
  const data = await fetchPortfolioContent();
  renderSharedChrome(data);

  const page = document.body.dataset.page;
  if (page === "home") renderHomePage(data);
  else if (page === "about") renderAboutPage(data);
  else if (page === "projects") renderProjectsPage(data);
  else if (page === "career") renderCareerPage(data);
}

initPageRenderer();
