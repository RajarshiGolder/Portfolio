/**
 * Default Portfolio Content Schema
 *
 * Used as a graceful fallback whenever Firestore `portfolio/content` is empty,
 * missing fields, or unreachable, and as the base structure for the CMS editor.
 */

export const DEFAULT_CONTENT = {
  general: {
    monogram: "RR",
    siteTitle: "Rajarshi Roy",
    footerHeading: "Stay in Touch",
    copyrightText: "© 2026 Rajarshi Roy. All rights reserved.",
    contact: {
      phone: "+880 1700-000000",
      email: "rajarshi@example.com",
      linkedin: "https://www.linkedin.com/",
      githubOrFacebook: "https://github.com/"
    }
  },
  home: {
    name: "Rajarshi",
    profilePhotoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
    bioStatement:
      "Computer Science undergraduate, systems builder, and aspiring software engineer passionate about clean architecture, developer tools, and human-centered web applications.",
    highlightsHeading: "Highlights of My Work",
    highlights: [
      {
        type: "image",
        mediaUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
        caption: "Designed and implemented a modular task-scheduling engine with both CLI and desktop GUI interfaces."
      },
      {
        type: "youtube",
        mediaUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        caption: "Live walkthrough and architecture demo of my real-time collaborative code review prototype."
      },
      {
        type: "image",
        mediaUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
        caption: "Open-source academic note organizer built with vanilla web standards and cloud synchronization."
      }
    ]
  },
  about: {
    pageSubtitle: "Academic background, technical toolkit, and language proficiencies.",
    shortBio:
      "I am a dedicated Computer Science student with a strong foundation in algorithms, operating systems, and full-stack web engineering. I enjoy turning complex problems into simple, maintainable software.",
    education: [
      {
        degree: "B.Sc. in Computer Science & Engineering",
        institution: "University of Dhaka — Dhaka, Bangladesh",
        dateRange: "2022 – Present",
        gpa: "CGPA: 3.88 / 4.00"
      },
      {
        degree: "Higher Secondary Certificate (Science)",
        institution: "Notre Dame College — Dhaka, Bangladesh",
        dateRange: "2019 – 2021",
        gpa: "GPA: 5.00 / 5.00"
      }
    ],
    skills: [
      {
        category: "Programming Languages",
        items: ["C / C++", "Python", "JavaScript (ES6+)", "SQL", "HTML5 & CSS3"]
      },
      {
        category: "Operating Systems",
        items: ["Linux (Ubuntu / Arch)", "Windows 11", "macOS"]
      },
      {
        category: "Tools & Platforms",
        items: ["Git & GitHub", "Firebase (Auth, Firestore, Storage)", "Docker", "VS Code"]
      },
      {
        category: "Soft Skills",
        items: ["Technical Writing", "Team Collaboration", "Public Speaking", "Problem Decomposition"]
      }
    ],
    languages: [
      {
        name: "English",
        level: "Fluent (C1)",
        breakdown: "IELTS Overall: 8.0 — Listening: 8.5, Reading: 8.5, Writing: 7.0, Speaking: 7.5"
      },
      {
        name: "Bengali",
        level: "Native",
        breakdown: "Full professional and academic proficiency."
      }
    ]
  },
  projects: {
    pageSubtitle: "Selected engineering projects, architectural roles, and upcoming explorations.",
    mainProjects: [
      {
        title: "PulseTask — Cross-Platform Task & Study Scheduler",
        overview:
          "A lightweight productivity suite engineered to manage academic deadlines, Pomodoro sessions, and recurring study blocks without bloated dependencies.",
        subVersions: [
          {
            label: "CLI Version",
            description: "Built in C++17 with local JSON persistence, colorized terminal tables, and zero external runtime requirements."
          },
          {
            label: "GUI Version",
            description: "Built with semantic HTML5, CSS3, and Vanilla ES6 modules backed by Cloud Firestore for cross-device sync."
          }
        ],
        roleParagraphs: [
          "I architected the core scheduling data structures and designed a unified JSON schema shared between the CLI and web clients.",
          "I also implemented the offline-first caching layer and wrote automated integration tests to verify conflict detection across time zones."
        ]
      },
      {
        title: "CampusConnect — Academic Resource Exchange",
        overview:
          "A centralized portal allowing students to share verified lecture notes, past exam solutions, and lab manuals organized by course code.",
        subVersions: [
          {
            label: "Web Portal",
            description: "Responsive multi-page web application with instant client-side filtering and Firebase Storage PDF previews."
          },
          {
            label: "Admin Moderation",
            description: "Role-gated dashboard allowing faculty and student moderators to approve, tag, and organize submissions."
          }
        ],
        roleParagraphs: [
          "As lead developer, I designed the Firestore security rules, authentication flow, and file upload pipeline.",
          "I collaborated with three classmates to gather usability feedback from 120+ students during the beta launch."
        ]
      }
    ],
    upcomingProjects: [
      {
        title: "AlgoLens Visualizer",
        description: "Interactive step-by-step graph and dynamic programming visualizer built purely with SVG and Vanilla JavaScript."
      },
      {
        title: "DocuDiff CLI",
        description: "Fast command-line tool for comparing structural changes across Markdown and LaTeX academic manuscripts."
      }
    ]
  },
  career: {
    pageSubtitle: "Key milestones, internships, and future direction on my engineering journey.",
    milestones: [
      {
        role: "Software Engineering Intern",
        organization: "TechNova Solutions — Dhaka",
        period: "Summer 2025",
        status: "Completed",
        description:
          "Developed internal RESTful API integrations, improved dashboard query latency by 32%, and wrote comprehensive onboarding documentation."
      },
      {
        role: "Undergraduate Teaching Assistant",
        organization: "Department of CSE, University of Dhaka",
        period: "2024 – Present",
        status: "Current",
        description:
          "Mentored 80+ first-year students in Data Structures and C Programming labs, held weekly office hours, and assisted in grading assignments."
      },
      {
        role: "Open Source Contributor",
        organization: "Various Developer Tooling Repositories",
        period: "2023 – Present",
        status: "Ongoing",
        description:
          "Contributed bug fixes, accessibility improvements, and documentation updates to community-maintained web utilities."
      },
      {
        role: "Target: Full-Stack / Systems Engineer",
        organization: "Global Product Teams",
        period: "2026 & Beyond",
        status: "Goal",
        description:
          "Seeking full-time software engineering roles focused on distributed systems, cloud infrastructure, and developer experience."
      }
    ]
  }
};

/**
 * Deep-merges partial Firestore data onto DEFAULT_CONTENT so missing keys
 * always fall back gracefully without crashing the renderer or editor.
 */
export function mergeWithDefaults(remoteData) {
  if (!remoteData || typeof remoteData !== "object") {
    return structuredClone(DEFAULT_CONTENT);
  }

  const base = structuredClone(DEFAULT_CONTENT);

  return {
    general: {
      ...base.general,
      ...(remoteData.general || {}),
      contact: {
        ...base.general.contact,
        ...(remoteData.general?.contact || {})
      }
    },
    home: {
      ...base.home,
      ...(remoteData.home || {}),
      highlights: Array.isArray(remoteData.home?.highlights)
        ? remoteData.home.highlights
        : base.home.highlights
    },
    about: {
      ...base.about,
      ...(remoteData.about || {}),
      education: Array.isArray(remoteData.about?.education)
        ? remoteData.about.education
        : base.about.education,
      skills: Array.isArray(remoteData.about?.skills)
        ? remoteData.about.skills
        : base.about.skills,
      languages: Array.isArray(remoteData.about?.languages)
        ? remoteData.about.languages
        : base.about.languages
    },
    projects: {
      ...base.projects,
      ...(remoteData.projects || {}),
      mainProjects: Array.isArray(remoteData.projects?.mainProjects)
        ? remoteData.projects.mainProjects
        : base.projects.mainProjects,
      upcomingProjects: Array.isArray(remoteData.projects?.upcomingProjects)
        ? remoteData.projects.upcomingProjects
        : base.projects.upcomingProjects
    },
    career: {
      ...base.career,
      ...(remoteData.career || {}),
      milestones: Array.isArray(remoteData.career?.milestones)
        ? remoteData.career.milestones
        : base.career.milestones
    }
  };
}
