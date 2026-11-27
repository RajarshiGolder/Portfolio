# Personal Portfolio & Live CMS

A clean, minimalist academic/developer portfolio website with a built-in live Content Management System (CMS) powered by semantic HTML5, modern CSS3, Vanilla JavaScript (ES6 Modules), and Firebase (Authentication, Cloud Firestore, and Firebase Storage).

## Project Structure

- `index.html` — Home page (Hero section, Highlights of My Work grid, Stay in Touch footer)
- `about.html` — About page (Short Bio, Education, Technical Skills, Languages)
- `projects.html` — Project Page (Main Projects with sub-versions & My Role, Upcoming Projects)
- `career.html` — Career Map (Timeline / Roadmap)
- `login.html` — Admin Login (Email/Password + Google Sign-In)
- `customize.html` — Protected Live CMS Dashboard (5-tab editor with dynamic lists, image uploads, and live Publish)
- `css/style.css` — Core design system and responsive layout styles
- `css/customize.css` — CMS editor, sticky publish bar, tabs, and toast styles
- `js/firebase-config.js` — Firebase v13.4.0 initialization & `ADMIN_EMAIL` configuration
- `js/default-content.js` — Fallback content schema (`DEFAULT_CONTENT`) and safe merge helper
- `js/auth-guard.js` — Navbar auth state, conditional `Customize` pill visibility, and `customize.html` route guard
- `js/renderer.js` — Firestore `portfolio/content` fetcher and public page renderer
- `js/customize.js` — CMS form controller, dynamic list builder, Storage uploader, and Firestore publisher

---

## Step-by-Step Firebase Setup

Your Firebase project configuration (`portfolio-assignment-ab13a`) is already wired into `js/firebase-config.js`. Complete the following steps in the [Firebase Console](https://console.firebase.google.com/) so Authentication, Firestore, and Storage work immediately:

### 1. Set Your Admin Email
Open `js/firebase-config.js` and update `ADMIN_EMAIL` to the exact email address you will use to sign in:
```js
export const ADMIN_EMAIL = "your-admin-email@example.com";
```

### 2. Enable Firebase Authentication
1. In the Firebase Console, open **Build → Authentication → Get started**.
2. Go to the **Sign-in method** tab:
   - Enable **Email/Password**.
   - (Optional) Enable **Google** and choose a project support email.
3. Go to the **Users** tab → **Add user** and create an account using the exact same email you set in `ADMIN_EMAIL`.
4. Under **Authentication → Settings → Authorized domains**, make sure `localhost` (and your production domain when deployed) is listed.

### 3. Enable Cloud Firestore & Set Security Rules
1. Open **Build → Firestore Database → Create database** (choose Production mode and your nearest region).
2. Go to the **Rules** tab and paste the following rules (replace `your-admin-email@example.com` with your `ADMIN_EMAIL`):
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read access for portfolio content; only the admin email can write
    match /portfolio/content {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.token.email == "your-admin-email@example.com";
    }
  }
}
```
3. Click **Publish**.

### 4. Enable Firebase Storage & Set Security Rules
1. Open **Build → Storage → Get started**.
2. Go to the **Rules** tab and paste:
```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.token.email == "your-admin-email@example.com";
    }
  }
}
```
3. Click **Publish**.

---

## Running Locally

Because the site uses ES6 Modules (`type="module"`), serve it over HTTP rather than opening `file://` directly:

```powershell
# Using Python 3
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
