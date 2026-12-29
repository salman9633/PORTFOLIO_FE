// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: "Salman Faris",
  role: "Full-stack developer",
  intro:
    "I build Node.js systems for SaaS and health-tech: REST APIs, MongoDB schemas, and Redis-backed workers that keep products fast as they grow.",
  location: "India",
  timeZone: "Asia/Kolkata",
  availability: "Open to opportunities",
  workPreference: "Available for remote work",
  learning: "System Design",
  exploring: "Rust",
  primaryStack: "Node.js",
  email: "salmanvaipees913@gmail.com",
  phone: "+91 9633081317",
  linkedin: "https://www.linkedin.com/in/salman-faris-dev",
  github: "https://github.com/salman9633",
  gitlab: "https://gitlab.com/salmanfaris9633",
  calendly: "https://calendly.com/salmanvaipees913/30min",
};

export const about = {
  summary: [
    "I'm a full-stack developer with 3+ years of experience building production systems for SaaS, health-tech and e-commerce companies. My strength is the backend: Node.js, Express and MongoDB, with careful schema design, indexing and query tuning.",
    "I've led a backend team through code review, refactoring and sprint delivery, and I'm comfortable on the frontend too, with React, Next.js and React Native. Right now I'm adding Rust and Axum to my toolkit.",
  ],
  facts: [
    "3+ years building production systems",
    "Led a backend team at Tactus Ventures",
    "Now learning Rust and Axum",
  ],
  education: {
    degree: "B.Sc Electronics",
    school: "Calicut University, India",
    period: "2019 – 2022",
  },
  certifications: [
    {
      name: "Git Tutorial",
      issuer: "Great Learning",
      date: "Jan 2023",
      url: "https://verify.mygreatlearning.com/verify/CDYLBLIM",
    },
    {
      name: "Machine Learning with Python",
      issuer: "IBM",
      date: "Mar 2022",
      url: "https://courses.cognitiveclass.ai/certificates/e8db2628aa9c4c9390db2776f75b5cff",
    },
    {
      name: "Java for Oracle Certification",
      issuer: "Alison",
      date: "Mar 2022",
      url: "https://alison.com/certification/check/$2y$10$FzhMCRA1X3ERXdMz2hL.9MTPu4W6jFsidk8CiYQdMfCw2VS7.ge",
    },
  ],
  languages: "English and Malayalam (read, write, speak) · Hindi and Arabic (read, write)",
};

export const skills = [
  { group: "Programming", items: ["JavaScript", "TypeScript", "Rust"] },
  { group: "Backend", items: ["Node.js", "Express.js", "Nest.js", "Axum"] },
  { group: "Frontend", items: ["React", "Next.js", "React Native", "Redux Toolkit", "RTK Query", "Tailwind CSS", "Bootstrap", "HTML", "CSS"] },
  { group: "Databases", items: ["MongoDB", "Mongoose", "PostgreSQL", "Redis", "Schema design"] },
  { group: "Queues", items: ["BullMQ", "RabbitMQ"] },
  { group: "Integrations", items: ["REST APIs", "Webhooks", "Socket.io", "Payment gateways", "API docs"] },
  { group: "DevOps & cloud", items: ["Git", "Docker", "Nginx", "AWS", "Firebase"] },
  { group: "Tools", items: ["Postman", "Hoppscotch", "MCP servers", "Docker Desktop", "Figma", "GitHub"] },
];

export const pixelMindResults = {
  api: [
    ["Calendar", "5–10 s", "300 ms–1 s"],
    ["Client listing", "7 s", "Under 1 s"],
    ["Reports", "10–20 s", "200 ms–1 s"],
  ],
  database: [
    ["Database calls per request", "1,001", "2", "99.8%"],
    ["Writes for 1,000 records", "1,000 requests", "2 batches", "99.8%"],
    ["Documents examined", "100,000", "100", "99.9%"],
    ["Query execution time", "2,000 ms", "50 ms", "97.5%"],
    ["Bulk processing time", "60 s", "5 s", "91.7%"],
  ],
};

export const experience = [
  {
    company: "Pixel Mind IT Solution",
    role: "Node.js Developer",
    period: "Nov 2024 – Present",
    summary: "Multi-tenant SaaS platform for gyms, health clubs and fitness studios.",
    results: pixelMindResults,
    points: [
      "Built REST APIs and MongoDB schemas for subscriptions, memberships and scheduling.",
      "Completed the MongoDB migration from version 2 to version 3 and separated read and write workloads across dedicated databases to reduce load.",
      "Optimized indexes and queries, batched writes and moved heavy tasks to Redis-backed workers using event-driven workflows.",
    ],
  },
  {
    company: "Tactus Ventures",
    role: "Software Developer",
    period: "Oct 2023 – Sep 2024",
    summary: "Health-tech mobile app paired with an IoT smart shoe that tracks vital health parameters.",
    points: [
      "Led the backend team and owned code review, refactoring and sprint delivery.",
      "Set up real-time Bluetooth communication between the smart shoe and the mobile app.",
      "Built backend services that process incoming device data for gait analysis and vital health parameters.",
      "Built and maintained the REST APIs connecting the app, backend services and device data pipelines.",
    ],
  },
  {
    company: "SCH Infotech",
    role: "Node.js Developer",
    period: "Feb 2023 – May 2023",
    summary: "B2B direct-selling platform linking suppliers, customers, factory and maintenance workflows.",
    points: [
      "Developed backend features for the platform.",
      "Built REST APIs in a SAP-certified engineering environment for business-critical integrations.",
      "Worked with cross-functional teams to ship features against client requirements.",
    ],
  },
  {
    company: "Brototype",
    role: "MEAN Stack Intern",
    period: "Jul 2022 – Feb 2023",
    summary: "Hands-on training across multiple live projects.",
    points: [
      "Built full-stack features with MongoDB, Express, Angular and Node.js.",
      "Implemented REST APIs and authentication flows for production-bound apps.",
      "Learned Git as both version control and a team collaboration tool.",
      "Worked on responsive frontends and backend integration.",
    ],
  },
];

export const projects = [
  {
    title: "E-commerce web app",
    period: "Nov – Dec 2022",
    description:
      "A store for selling games, with backend logic in Express.js and data in MongoDB. Deployed on AWS EC2 and Hostinger, including hosting and environment setup.",
    tech: ["Node.js", "Express.js", "MongoDB", "AWS EC2"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/salman9633/focus_gaming",
        type: "github",
      },
      {
        label: "YouTube Demo",
        href: "https://www.youtube.com/watch?v=28SeloZhKtY",
        type: "youtube",
      },
      {
        label: "Documentation",
        href: "https://www.linkedin.com/posts/salman-faris-b7b4611b0_javascript-nodejs-aws-activity-7010238545915248640-Swd8/?utm_source=share&utm_medium=member_desktop",
        type: "docs",
      },
    ],
  },
  {
    title: "Personal banking app",
    period: "Aug 2024",
    description:
      "A banking app for connecting multiple accounts and managing payments, built with Next.js, Tailwind CSS and the shadcn/ui component kit.",
    tech: ["Next.js", "Tailwind CSS", "shadcn/ui"],
    links: [
      {
        label: "Live URL",
        href: "https://next-banking-1dvr5gqxg-salmanfaris-projects.vercel.app/",
        type: "live",
      },
      {
        label: "GitHub",
        href: "https://github.com/salman9633/NEXT-banking-app",
        type: "github",
      },
      {
        label: "YouTube Demo",
        href: "https://youtu.be/_RJ7a2s5ETk",
        type: "youtube",
      },
    ],
  },
  {
    title: "Smart blind stick",
    period: "Nov 2021 – Jan 2022",
    description:
      "An electronic walking aid for visually impaired users, built on a Raspberry Pi with sensor-based obstacle detection and real-time alerts.",
    tech: ["Raspberry Pi", "Python", "IoT sensors"],
  },
];

export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];
