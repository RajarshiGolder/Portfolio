/**
 * Authentication Guard & Navigation State Controller
 *
 * Manages:
 * 1. Conditional visibility of the "Customize" admin pill link in the navbar
 *    (strictly shown only when user.email === ADMIN_EMAIL).
 * 2. Login / Logout button state in the header.
 * 3. Mobile hamburger menu toggle.
 * 4. Route protection for customize.html via requireAdminAuth().
 */

import {
  auth,
  ADMIN_EMAIL,
  onAuthStateChanged,
  signOut
} from "./firebase-config.js";

/**
 * Checks whether a Firebase user object matches the configured ADMIN_EMAIL.
 * @param {import("firebase/auth").User | null} user
 * @returns {boolean}
 */
export function isAdminUser(user) {
  return Boolean(user && typeof user.email === "string" && user.email === ADMIN_EMAIL);
}

/**
 * Initializes shared navbar auth state and mobile menu interactions.
 */
export function initNavbarAuth() {
  const customizeNavItem = document.getElementById("nav-customize-item");
  const authBtn = document.getElementById("nav-auth-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");

  // Mobile menu toggle
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  onAuthStateChanged(auth, (user) => {
    const adminAuthorized = isAdminUser(user);

    // Strictly show Customize link only when logged in as ADMIN_EMAIL
    if (customizeNavItem) {
      if (adminAuthorized) {
        customizeNavItem.classList.remove("hidden");
      } else {
        customizeNavItem.classList.add("hidden");
      }
    }

    // Update Admin Login / Logout button
    if (authBtn) {
      if (user) {
        authBtn.textContent = "Logout";
        authBtn.title = `Signed in as ${user.email || "user"}`;
        authBtn.onclick = async () => {
          try {
            await signOut(auth);
            if (window.location.pathname.endsWith("customize.html")) {
              window.location.replace("index.html");
            }
          } catch (err) {
            console.error("Sign-out failed:", err);
          }
        };
      } else {
        authBtn.textContent = "Admin Login";
        authBtn.title = "Sign in to manage portfolio content";
        authBtn.onclick = () => {
          window.location.href = "login.html";
        };
      }
    }
  });
}

/**
 * Protects customize.html: immediately redirects to index.html if the user
 * is not authenticated or their email does not strictly match ADMIN_EMAIL.
 * @param {(user: import("firebase/auth").User) => void} onAuthorized
 */
export function requireAdminAuth(onAuthorized) {
  let initialized = false;

  onAuthStateChanged(auth, (user) => {
    if (!isAdminUser(user)) {
      window.location.replace("index.html");
      return;
    }

    if (!initialized) {
      initialized = true;
      onAuthorized(user);
    }
  });
}

// Auto-initialize navbar on every page that loads this module
initNavbarAuth();
