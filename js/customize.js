/**
 * Customize CMS Controller (customize.html)
 *
 * Protected by requireAdminAuth(). Loads portfolio/content from Firestore,
 * populates the 5-tab editor with dynamic list controls and Firebase Storage
 * image uploaders, and publishes updates via setDoc(..., { merge: true }).
 */

import {
  CONTENT_DOC_REF,
  storage,
  getDoc,
  setDoc,
  ref,
  uploadBytes,
  getDownloadURL
} from "./firebase-config.js";
import { requireAdminAuth } from "./auth-guard.js";
import { mergeWithDefaults } from "./default-content.js";

const guardLoadingEl = document.getElementById("cms-guard-loading");
const cmsWorkspaceEl = document.getElementById("cms-workspace");
const cmsForm = document.getElementById("cms-form");
const toastEl = document.getElementById("cms-toast");

let currentState = null;

/**
 * Shows a non-blocking toast notification.
 * @param {string} message
 * @param {"success" | "error"} type
 */
function showToast(message, type = "success") {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = `toast toast-${type} show`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3800);
}

/**
 * Uploads an image file to Firebase Storage and returns its download URL.
 * @param {File} file
 * @param {string} folder
 */
async function uploadImageToStorage(file, folder = "portfolio-images") {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}

/**
 * Wires up tab switching in the CMS editor.
 */
function initTabs() {
  const tabBtns = document.querySelectorAll(".cms-tab-btn");
  const tabPanels = document.querySelectorAll(".cms-tab-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    });
  });
}

/**
 * Creates a standard labeled input or textarea group.
 */
function createField({ label, value = "", type = "text", placeholder = "", required = false, onChange }) {
  const group = document.createElement("div");
  group.className = "form-group";

  const lbl = document.createElement("label");
  lbl.textContent = label;
  group.appendChild(lbl);

  let input;
  if (type === "textarea") {
    input = document.createElement("textarea");
  } else {
    input = document.createElement("input");
    input.type = type;
  }

  input.className = "form-control";
  input.value = value;
  input.placeholder = placeholder;
  if (required) input.required = true;

  input.addEventListener("input", (e) => onChange(e.target.value));
  group.appendChild(input);
  return group;
}

/**
 * Creates an Image URL field paired with a Firebase Storage file upload button.
 */
function createImageUploaderField({ label, value = "", folder, onChange }) {
  const group = document.createElement("div");
  group.className = "form-group";

  const lbl = document.createElement("label");
  lbl.textContent = label;
  group.appendChild(lbl);

  const row = document.createElement("div");
  row.className = "image-input-row";

  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.className = "form-control";
  urlInput.value = value;
  urlInput.placeholder = "https://... or upload an image";

  const preview = document.createElement("img");
  preview.className = "image-preview-thumb";
  preview.alt = "Preview";
  preview.src = value || "";
  if (!value) preview.classList.add("hidden");

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.className = "upload-input-hidden";

  const uploadLabel = document.createElement("label");
  uploadLabel.className = "upload-label";
  uploadLabel.textContent = "Upload Image";
  uploadLabel.appendChild(fileInput);

  urlInput.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    onChange(val);
    if (val) {
      preview.src = val;
      preview.classList.remove("hidden");
    } else {
      preview.classList.add("hidden");
    }
  });

  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const originalText = uploadLabel.childNodes[0].textContent;
    uploadLabel.childNodes[0].textContent = "Uploading...";
    try {
      const downloadUrl = await uploadImageToStorage(file, folder);
      urlInput.value = downloadUrl;
      preview.src = downloadUrl;
      preview.classList.remove("hidden");
      onChange(downloadUrl);
      showToast("Image uploaded to Firebase Storage.", "success");
    } catch (err) {
      console.error("Storage upload error:", err);
      showToast("Image upload failed. Check Firebase Storage rules.", "error");
    } finally {
      uploadLabel.childNodes[0].textContent = originalText;
      fileInput.value = "";
    }
  });

  row.append(urlInput, uploadLabel, preview);
  group.appendChild(row);
  return group;
}

/**
 * Helper to create a repeatable item wrapper with title and Remove button.
 */
function createRepeatableWrapper(titleText, onRemove) {
  const card = document.createElement("div");
  card.className = "repeatable-item";

  const header = document.createElement("div");
  header.className = "repeatable-item-header";

  const title = document.createElement("span");
  title.className = "repeatable-item-title";
  title.textContent = titleText;

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-sm btn-danger-outline";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", onRemove);

  header.append(title, removeBtn);
  card.appendChild(header);
  return card;
}

// ============================================================================
// Renderers for Dynamic Lists in the CMS Form
// ============================================================================

function renderHighlightsEditor() {
  const container = document.getElementById("cms-highlights-list");
  container.innerHTML = "";

  currentState.home.highlights.forEach((item, index) => {
    const card = createRepeatableWrapper(`Highlight Card #${index + 1}`, () => {
      currentState.home.highlights.splice(index, 1);
      renderHighlightsEditor();
    });

    const typeGroup = document.createElement("div");
    typeGroup.className = "form-group";
    const typeLabel = document.createElement("label");
    typeLabel.textContent = "Media Type";
    const select = document.createElement("select");
    select.className = "form-control";
    select.innerHTML = `
      <option value="image">Image Thumbnail</option>
      <option value="youtube">YouTube Video Embed</option>
    `;
    select.value = item.type === "youtube" ? "youtube" : "image";
    typeGroup.append(typeLabel, select);
    card.appendChild(typeGroup);

    const mediaContainer = document.createElement("div");
    const renderMediaInput = () => {
      mediaContainer.innerHTML = "";
      if (item.type === "youtube") {
        mediaContainer.appendChild(
          createField({
            label: "YouTube URL",
            value: item.mediaUrl || "",
            type: "url",
            placeholder: "https://www.youtube.com/watch?v=...",
            onChange: (val) => { item.mediaUrl = val; }
          })
        );
      } else {
        mediaContainer.appendChild(
          createImageUploaderField({
            label: "Thumbnail Image URL or Upload",
            value: item.mediaUrl || "",
            folder: "highlights",
            onChange: (val) => { item.mediaUrl = val; }
          })
        );
      }
    };

    select.addEventListener("change", (e) => {
      item.type = e.target.value;
      renderMediaInput();
    });

    renderMediaInput();
    card.appendChild(mediaContainer);

    card.appendChild(
      createField({
        label: "Caption",
        value: item.caption || "",
        type: "textarea",
        required: true,
        onChange: (val) => { item.caption = val; }
      })
    );

    container.appendChild(card);
  });
}

function renderEducationEditor() {
  const container = document.getElementById("cms-education-list");
  container.innerHTML = "";

  currentState.about.education.forEach((edu, index) => {
    const card = createRepeatableWrapper(`Education Entry #${index + 1}`, () => {
      currentState.about.education.splice(index, 1);
      renderEducationEditor();
    });

    card.appendChild(
      createField({
        label: "Degree / Certificate Title",
        value: edu.degree || "",
        required: true,
        onChange: (val) => { edu.degree = val; }
      })
    );
    card.appendChild(
      createField({
        label: "Institution & Location",
        value: edu.institution || "",
        required: true,
        onChange: (val) => { edu.institution = val; }
      })
    );

    const grid = document.createElement("div");
    grid.className = "cms-grid-2";
    grid.appendChild(
      createField({
        label: "Date Range",
        value: edu.dateRange || "",
        placeholder: "e.g., 2022 – Present",
        onChange: (val) => { edu.dateRange = val; }
      })
    );
    grid.appendChild(
      createField({
        label: "CGPA / GPA",
        value: edu.gpa || "",
        placeholder: "e.g., CGPA: 3.88 / 4.00",
        onChange: (val) => { edu.gpa = val; }
      })
    );
    card.appendChild(grid);
    container.appendChild(card);
  });
}

function renderSkillsEditor() {
  const container = document.getElementById("cms-skills-list");
  container.innerHTML = "";

  currentState.about.skills.forEach((cat, index) => {
    const card = createRepeatableWrapper(`Skill Category #${index + 1}`, () => {
      currentState.about.skills.splice(index, 1);
      renderSkillsEditor();
    });

    card.appendChild(
      createField({
        label: "Category Name",
        value: cat.category || "",
        required: true,
        onChange: (val) => { cat.category = val; }
      })
    );

    const itemsGroup = createField({
      label: "Skills (one per line)",
      value: (cat.items || []).join("\n"),
      type: "textarea",
      placeholder: "Python\nJavaScript (ES6+)\nSQL",
      onChange: (val) => {
        cat.items = val
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    });
    card.appendChild(itemsGroup);
    container.appendChild(card);
  });
}

function renderLanguagesEditor() {
  const container = document.getElementById("cms-languages-list");
  container.innerHTML = "";

  currentState.about.languages.forEach((lang, index) => {
    const card = createRepeatableWrapper(`Language #${index + 1}`, () => {
      currentState.about.languages.splice(index, 1);
      renderLanguagesEditor();
    });

    const grid = document.createElement("div");
    grid.className = "cms-grid-2";
    grid.appendChild(
      createField({
        label: "Language Name",
        value: lang.name || "",
        required: true,
        onChange: (val) => { lang.name = val; }
      })
    );
    grid.appendChild(
      createField({
        label: "Proficiency Level",
        value: lang.level || "",
        placeholder: "e.g., Fluent (C1) / Native",
        onChange: (val) => { lang.level = val; }
      })
    );
    card.appendChild(grid);

    card.appendChild(
      createField({
        label: "Optional Sub-score / Breakdown",
        value: lang.breakdown || "",
        placeholder: "e.g., IELTS: Listening 8.5, Reading 8.5, Writing 7.0, Speaking 7.5",
        onChange: (val) => { lang.breakdown = val; }
      })
    );

    container.appendChild(card);
  });
}

function renderMainProjectsEditor() {
  const container = document.getElementById("cms-main-projects-list");
  container.innerHTML = "";

  currentState.projects.mainProjects.forEach((proj, index) => {
    const card = createRepeatableWrapper(`Main Project #${index + 1}`, () => {
      currentState.projects.mainProjects.splice(index, 1);
      renderMainProjectsEditor();
    });

    card.appendChild(
      createField({
        label: "Project Title",
        value: proj.title || "",
        required: true,
        onChange: (val) => { proj.title = val; }
      })
    );
    card.appendChild(
      createField({
        label: "Bold Overview Summary",
        value: proj.overview || "",
        type: "textarea",
        required: true,
        onChange: (val) => { proj.overview = val; }
      })
    );

    // Sub-versions nested list
    const subWrap = document.createElement("div");
    subWrap.className = "form-group";
    const subHeader = document.createElement("div");
    subHeader.style.display = "flex";
    subHeader.style.justifyContent = "space-between";
    subHeader.style.alignItems = "center";
    subHeader.style.marginBottom = "8px";

    const subLabel = document.createElement("label");
    subLabel.textContent = "Sub-Version Descriptions (e.g., CLI vs. GUI)";
    subLabel.style.marginBottom = "0";

    const addSubBtn = document.createElement("button");
    addSubBtn.type = "button";
    addSubBtn.className = "btn btn-sm btn-outline";
    addSubBtn.textContent = "+ Add Sub-Version";
    addSubBtn.addEventListener("click", () => {
      proj.subVersions = proj.subVersions || [];
      proj.subVersions.push({ label: "New Version", description: "" });
      renderMainProjectsEditor();
    });

    subHeader.append(subLabel, addSubBtn);
    subWrap.appendChild(subHeader);

    (proj.subVersions || []).forEach((sv, svIdx) => {
      const svBox = document.createElement("div");
      svBox.style.border = "1px solid var(--border-subtle)";
      svBox.style.borderRadius = "var(--radius-sm)";
      svBox.style.padding = "12px";
      svBox.style.marginBottom = "10px";
      svBox.style.background = "#FFFFFF";

      const svTop = document.createElement("div");
      svTop.style.display = "flex";
      svTop.style.justifyContent = "space-between";
      svTop.style.marginBottom = "8px";
      const svTitle = document.createElement("strong");
      svTitle.textContent = `Sub-Version #${svIdx + 1}`;
      svTitle.style.fontSize = "0.85rem";
      const rmSv = document.createElement("button");
      rmSv.type = "button";
      rmSv.className = "btn btn-sm btn-danger-outline";
      rmSv.textContent = "Remove";
      rmSv.addEventListener("click", () => {
        proj.subVersions.splice(svIdx, 1);
        renderMainProjectsEditor();
      });
      svTop.append(svTitle, rmSv);
      svBox.appendChild(svTop);

      svBox.appendChild(
        createField({
          label: "Version Label",
          value: sv.label || "",
          onChange: (val) => { sv.label = val; }
        })
      );
      svBox.appendChild(
        createField({
          label: "Description",
          value: sv.description || "",
          type: "textarea",
          onChange: (val) => { sv.description = val; }
        })
      );
      subWrap.appendChild(svBox);
    });

    card.appendChild(subWrap);

    card.appendChild(
      createField({
        label: "My Role (separate paragraphs with a blank line)",
        value: (proj.roleParagraphs || []).join("\n\n"),
        type: "textarea",
        onChange: (val) => {
          proj.roleParagraphs = val
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean);
        }
      })
    );

    container.appendChild(card);
  });
}

function renderUpcomingProjectsEditor() {
  const container = document.getElementById("cms-upcoming-projects-list");
  container.innerHTML = "";

  currentState.projects.upcomingProjects.forEach((up, index) => {
    const card = createRepeatableWrapper(`Upcoming Project #${index + 1}`, () => {
      currentState.projects.upcomingProjects.splice(index, 1);
      renderUpcomingProjectsEditor();
    });

    card.appendChild(
      createField({
        label: "Project Title",
        value: up.title || "",
        required: true,
        onChange: (val) => { up.title = val; }
      })
    );
    card.appendChild(
      createField({
        label: "Short Description",
        value: up.description || "",
        type: "textarea",
        onChange: (val) => { up.description = val; }
      })
    );
    container.appendChild(card);
  });
}

function renderCareerEditor() {
  const container = document.getElementById("cms-career-list");
  container.innerHTML = "";

  currentState.career.milestones.forEach((node, index) => {
    const card = createRepeatableWrapper(`Career Milestone #${index + 1}`, () => {
      currentState.career.milestones.splice(index, 1);
      renderCareerEditor();
    });

    const grid1 = document.createElement("div");
    grid1.className = "cms-grid-2";
    grid1.appendChild(
      createField({
        label: "Role / Milestone Title",
        value: node.role || "",
        required: true,
        onChange: (val) => { node.role = val; }
      })
    );
    grid1.appendChild(
      createField({
        label: "Time Period",
        value: node.period || "",
        placeholder: "e.g., 2024 – Present",
        onChange: (val) => { node.period = val; }
      })
    );
    card.appendChild(grid1);

    const grid2 = document.createElement("div");
    grid2.className = "cms-grid-2";
    grid2.appendChild(
      createField({
        label: "Organization / Context",
        value: node.organization || "",
        onChange: (val) => { node.organization = val; }
      })
    );
    grid2.appendChild(
      createField({
        label: "Status Tag",
        value: node.status || "",
        placeholder: "e.g., Current, Completed, Goal",
        onChange: (val) => { node.status = val; }
      })
    );
    card.appendChild(grid2);

    card.appendChild(
      createField({
        label: "Description",
        value: node.description || "",
        type: "textarea",
        onChange: (val) => { node.description = val; }
      })
    );

    container.appendChild(card);
  });
}

/**
 * Populates static scalar inputs and initializes all dynamic list editors.
 */
function populateForm() {
  // General & Nav
  document.getElementById("gen-monogram").value = currentState.general.monogram || "";
  document.getElementById("gen-site-title").value = currentState.general.siteTitle || "";
  document.getElementById("gen-footer-heading").value = currentState.general.footerHeading || "";
  document.getElementById("gen-copyright").value = currentState.general.copyrightText || "";
  document.getElementById("gen-phone").value = currentState.general.contact?.phone || "";
  document.getElementById("gen-email").value = currentState.general.contact?.email || "";
  document.getElementById("gen-linkedin").value = currentState.general.contact?.linkedin || "";
  document.getElementById("gen-social").value = currentState.general.contact?.githubOrFacebook || "";

  // Home
  document.getElementById("home-name").value = currentState.home.name || "";
  document.getElementById("home-bio").value = currentState.home.bioStatement || "";
  document.getElementById("home-highlights-heading").value = currentState.home.highlightsHeading || "";

  const photoMount = document.getElementById("home-photo-uploader");
  photoMount.innerHTML = "";
  photoMount.appendChild(
    createImageUploaderField({
      label: "Profile Photo URL or Upload",
      value: currentState.home.profilePhotoUrl || "",
      folder: "profile",
      onChange: (val) => {
        currentState.home.profilePhotoUrl = val;
      }
    })
  );

  // About
  document.getElementById("about-subtitle-input").value = currentState.about.pageSubtitle || "";
  document.getElementById("about-short-bio-input").value = currentState.about.shortBio || "";

  // Projects
  document.getElementById("projects-subtitle-input").value = currentState.projects.pageSubtitle || "";

  // Career
  document.getElementById("career-subtitle-input").value = currentState.career.pageSubtitle || "";

  // Render dynamic lists
  renderHighlightsEditor();
  renderEducationEditor();
  renderSkillsEditor();
  renderLanguagesEditor();
  renderMainProjectsEditor();
  renderUpcomingProjectsEditor();
  renderCareerEditor();
}

/**
 * Reads scalar inputs into currentState before publishing.
 */
function syncScalarInputsToState() {
  currentState.general.monogram = document.getElementById("gen-monogram").value.trim();
  currentState.general.siteTitle = document.getElementById("gen-site-title").value.trim();
  currentState.general.footerHeading = document.getElementById("gen-footer-heading").value.trim();
  currentState.general.copyrightText = document.getElementById("gen-copyright").value.trim();
  currentState.general.contact = {
    phone: document.getElementById("gen-phone").value.trim(),
    email: document.getElementById("gen-email").value.trim(),
    linkedin: document.getElementById("gen-linkedin").value.trim(),
    githubOrFacebook: document.getElementById("gen-social").value.trim()
  };

  currentState.home.name = document.getElementById("home-name").value.trim();
  currentState.home.bioStatement = document.getElementById("home-bio").value.trim();
  currentState.home.highlightsHeading = document.getElementById("home-highlights-heading").value.trim();

  currentState.about.pageSubtitle = document.getElementById("about-subtitle-input").value.trim();
  currentState.about.shortBio = document.getElementById("about-short-bio-input").value.trim();

  currentState.projects.pageSubtitle = document.getElementById("projects-subtitle-input").value.trim();
  currentState.career.pageSubtitle = document.getElementById("career-subtitle-input").value.trim();
}

/**
 * Wires "+ Add Item" buttons and Publish submission.
 */
function initEditorControls() {
  document.getElementById("add-highlight-btn").addEventListener("click", () => {
    currentState.home.highlights.push({ type: "image", mediaUrl: "", caption: "" });
    renderHighlightsEditor();
  });

  document.getElementById("add-education-btn").addEventListener("click", () => {
    currentState.about.education.push({ degree: "", institution: "", dateRange: "", gpa: "" });
    renderEducationEditor();
  });

  document.getElementById("add-skill-btn").addEventListener("click", () => {
    currentState.about.skills.push({ category: "", items: [] });
    renderSkillsEditor();
  });

  document.getElementById("add-language-btn").addEventListener("click", () => {
    currentState.about.languages.push({ name: "", level: "", breakdown: "" });
    renderLanguagesEditor();
  });

  document.getElementById("add-main-project-btn").addEventListener("click", () => {
    currentState.projects.mainProjects.push({
      title: "",
      overview: "",
      subVersions: [],
      roleParagraphs: []
    });
    renderMainProjectsEditor();
  });

  document.getElementById("add-upcoming-project-btn").addEventListener("click", () => {
    currentState.projects.upcomingProjects.push({ title: "", description: "" });
    renderUpcomingProjectsEditor();
  });

  document.getElementById("add-career-btn").addEventListener("click", () => {
    currentState.career.milestones.push({
      role: "",
      organization: "",
      period: "",
      status: "",
      description: ""
    });
    renderCareerEditor();
  });

  const publishBtns = document.querySelectorAll(".publish-btn");

  cmsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cmsForm.reportValidity()) return;

    syncScalarInputsToState();

    publishBtns.forEach((btn) => {
      btn.disabled = true;
      btn.dataset.originalHtml = btn.innerHTML;
      btn.innerHTML = `<span class="spinner spinner-sm" aria-hidden="true"></span> Publishing...`;
    });

    try {
      await setDoc(CONTENT_DOC_REF, currentState, { merge: true });
      showToast("Published! Changes are now live.", "success");
    } catch (err) {
      console.error("Failed to publish to Firestore:", err);
      showToast("Publish failed. Verify Firestore rules & connection.", "error");
    } finally {
      publishBtns.forEach((btn) => {
        btn.disabled = false;
        btn.innerHTML = btn.dataset.originalHtml || "Publish";
      });
    }
  });
}

// ============================================================================
// Protected Entry Point
// ============================================================================
requireAdminAuth(async (user) => {
  const adminBadge = document.getElementById("cms-admin-email");
  if (adminBadge) adminBadge.textContent = `Signed in as ${user.email}`;

  try {
    const snap = await getDoc(CONTENT_DOC_REF);
    currentState = mergeWithDefaults(snap.exists() ? snap.data() : null);
  } catch (err) {
    console.warn("Could not load existing Firestore doc; starting with defaults.", err);
    currentState = mergeWithDefaults(null);
  }

  initTabs();
  populateForm();
  initEditorControls();

  if (guardLoadingEl) guardLoadingEl.classList.add("hidden");
  if (cmsWorkspaceEl) cmsWorkspaceEl.classList.remove("hidden");
});
