require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Profile = require('../models/Profile');
const Project = require('../models/Project');
const Skill = require('../models/Skill');

const profileData = {
  name: 'Karann Singh',
  tagline: 'Full-Stack Developer & Software Engineer',
  bio:
    'Computer Science & Engineering student at Galgotias University focused on building fast, privacy-first web tools, cross-platform desktop apps, and scalable full-stack systems.',
  location: 'Greater Noida, India',
  email: 'karann@example.com',
  githubUrl: 'https://github.com/mbywho',
  linkedinUrl: 'https://linkedin.com/in/karannsingh',
  resumeUrl: '/assets/Karann_Singh_Resume.pdf',
  availabilityStatus: true,
};

const skillsData = [
  // Frontend
  { name: 'HTML5', category: 'Frontend', proficiency: 95, iconClass: 'code' },
  { name: 'CSS3', category: 'Frontend', proficiency: 92, iconClass: 'layout' },
  { name: 'JavaScript ES6+', category: 'Frontend', proficiency: 94, iconClass: 'terminal' },
  { name: 'React', category: 'Frontend', proficiency: 90, iconClass: 'atom' },
  { name: 'Tailwind CSS', category: 'Frontend', proficiency: 88, iconClass: 'palette' },

  // Backend
  { name: 'Node.js', category: 'Backend', proficiency: 90, iconClass: 'server' },
  { name: 'Express.js', category: 'Backend', proficiency: 88, iconClass: 'route' },
  { name: 'RESTful APIs', category: 'Backend', proficiency: 92, iconClass: 'api' },
  { name: 'Rust / Tauri', category: 'Backend', proficiency: 78, iconClass: 'cpu' },

  // Database
  { name: 'MongoDB', category: 'Database', proficiency: 86, iconClass: 'database' },
  { name: 'Mongoose', category: 'Database', proficiency: 85, iconClass: 'layers' },
  { name: 'Cloud Firestore', category: 'Database', proficiency: 82, iconClass: 'cloud' },

  // Tools
  { name: 'Git & GitHub Actions', category: 'Tools', proficiency: 90, iconClass: 'git' },
  { name: 'Firebase Hosting', category: 'Tools', proficiency: 88, iconClass: 'flame' },
  { name: 'Vite', category: 'Tools', proficiency: 86, iconClass: 'bolt' },
  { name: 'Xcode', category: 'Tools', proficiency: 75, iconClass: 'wrench' },
];

const projectsData = [
  {
    title: 'Veritas (VerseView)',
    slug: 'veritas-verseview',
    summary:
      'Cross-platform presentation and projection app with dual-window output and local-network remote control.',
    description:
      'Cross-platform presentation and projection app built with Tauri, Rust, and React featuring dual-window output, QR code local-network remote control, and custom XML song importing.',
    techStack: ['Tauri', 'Rust', 'React', 'GitHub Actions'],
    category: 'Desktop & Full-Stack',
    liveUrl: '',
    repoUrl: 'https://github.com/mbywho/veritas',
    featured: true,
    order: 1,
  },
  {
    title: 'Read WhatsApp Chat',
    slug: 'read-whatsapp-chat',
    summary:
      'Zero-cost, 100% client-side web tool that parses exported WhatsApp archives in browser memory.',
    description:
      'Zero-cost, 100% client-side web tool that parses exported WhatsApp .zip and .txt archives in browser memory with inline media rendering.',
    techStack: ['JavaScript', 'HTML5', 'CSS3', 'Firebase Hosting'],
    category: 'Web Apps',
    liveUrl: 'https://readwhatsappchat.web.app',
    repoUrl: 'https://github.com/mbywho/read-whatsapp-chat',
    featured: true,
    order: 2,
  },
  {
    title: 'Site Locker Pro',
    slug: 'site-locker-pro',
    summary:
      'Bypass-proof Manifest V3 Chrome extension intercepting requests at document_start with a password lock screen.',
    description:
      'Bypass-proof Manifest V3 Chrome extension using background service workers to intercept requests at document_start with a password-protected lock screen.',
    techStack: ['JavaScript', 'Chrome Extensions API', 'Manifest V3'],
    category: 'Browser Extensions',
    liveUrl: '',
    repoUrl: 'https://github.com/mbywho/site-locker-pro',
    featured: true,
    order: 3,
  },
  {
    title: 'Bluey Dual-Device Assistant',
    slug: 'bluey-dual-device-assistant',
    summary:
      'Native iOS and macOS menu bar companion assistant communicating over local network.',
    description:
      'Native iOS and macOS menu bar companion assistant communicating over local network.',
    techStack: ['Swift', 'Xcode', 'UIKit', 'Local Networking'],
    category: 'Systems & Native',
    liveUrl: '',
    repoUrl: 'https://github.com/mbywho/bluey-assistant',
    featured: false,
    order: 4,
  },
  {
    title: 'Samarth Herbal E-Commerce',
    slug: 'samarth-herbal-ecommerce',
    summary:
      'Full-featured natural skincare and wellness storefront with product catalog and wholesale ordering flows.',
    description:
      'Full-featured natural skincare and wellness storefront with product catalog and wholesale ordering flows.',
    techStack: ['React', 'Tailwind CSS', 'Vite', 'Axios'],
    category: 'Web Apps',
    liveUrl: '',
    repoUrl: 'https://github.com/mbywho/samarth-herbal',
    featured: false,
    order: 5,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Profile.deleteMany({}),
      Project.deleteMany({}),
      Skill.deleteMany({}),
    ]);

    const [profile, projects, skills] = await Promise.all([
      Profile.create(profileData),
      Project.insertMany(projectsData),
      Skill.insertMany(skillsData),
    ]);

    console.log(
      `Seeded successfully: 1 profile (${profile.name}), ${projects.length} projects, ${skills.length} skills.`
    );
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error.message);
    await mongoose.connection.close().catch(() => { });
    process.exit(1);
  }
};

seedDatabase();
