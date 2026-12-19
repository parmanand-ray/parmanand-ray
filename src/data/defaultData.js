/**
 * ============================================================
 *  defaultData.js — Portfolio ka DEFAULT / FALLBACK content
 * ============================================================
 *  Ye file do kaam karti hai:
 *  1) Frontend: Agar backend (API) band hai ya MongoDB connect nahi hua,
 *     to website khali na dikhe — isliye yahi data dikhaya jata hai.
 *  2) Backend seed: `server/` ka seed script isi file ko import karke
 *     MongoDB me pehli baar saara data daal deta hai (npm run seed).
 *
 *  ⚠️ Is file me JSX ya React import mat karna — ye "pure JS" honi chahiye
 *     taaki Node.js (server) bhi ise bina kisi build ke import kar sake.
 *  Icons ko yahan "string name" ki tarah rakha hai (jaise "Code2"),
 *  aur frontend me `iconMap` unhe asli icon component me badal deta hai.
 * ============================================================
 */
import { architectures } from "./architectures.js";

// ---------- PROFILE: ek hi document, poori site ki basic info ----------
export const defaultProfile = {
  name: "Parmanand Ray", // Poora naam — hero, footer, title me use hota hai
  logoText: "PR", // Navbar/footer me chhota logo text
  // Hero me ye roles ek ke baad ek "typing" effect ke saath badalte hain
  roles: [
    "Full Stack Developer",
    "MERN Stack Developer",
    "PHP & MySQL Developer",
    "AI Integration Enthusiast",
  ],
  heroTitle: "Building full-stack web applications with",
  heroHighlight: "modern solutions.", // Heading ka italic/colored hissa
  heroDescription:
    "Full Stack Web Developer skilled in the MERN stack — building responsive applications, REST APIs, authentication systems and AI-integrated solutions with modern web technologies.",
  // About section ke paragraphs (har item = ek paragraph)
  about: [
    "I am Parmanand Ray, a Full Stack Web Developer passionate about building modern, responsive, and scalable web applications. I specialize in JavaScript, React.js, Node.js, Express.js, MongoDB, and PHP, with experience in developing complete web solutions from frontend interfaces to backend APIs.",
    "I enjoy transforming ideas into functional digital products by writing clean code, designing efficient solutions, and building user-focused applications. I have worked on projects involving authentication systems, REST APIs, AI-powered applications, and database-driven platforms using the MERN stack, MySQL, and the Gemini API.",
    "Currently, I am focused on sharpening my development skills, exploring new technologies, and creating impactful web experiences. I believe in continuous learning, problem-solving, and delivering solutions that combine performance, simplicity, and great user experience.",
  ],
  quote:
    "Building innovative and scalable digital solutions through clean code, modern technologies, and problem-solving.",
  email: "parmanand.raay@gmail.com",
  phone: "+91 82949 52890",
  location: "Noida, India",
  resumeUrl: "/parmanand_resume.pdf", // public/ folder wali PDF
  profileImage: "/profile.png",
  available: true, // true => "Available for work" badge dikhega
  availabilityText:
    "I'm currently open to new opportunities and exciting projects. Whether you need a full-time engineer or a freelance developer, let's talk!",
  careerStart: "2025-07-01", // Isi date se "X+ years experience" calculate hota hai
  projectsCompleted: 11, // Hero/About stats me dikhne wala number
  defaultTheme: "teal", // Naye visitor ka accent color (admin se change ho sakta hai)
  defaultMode: "system", // "system" = visitor ke phone/PC ki setting, ya "dark" / "light"
  // Social links — platform name se icon apne aap choose hota hai
  socials: [
    { platform: "github", url: "https://github.com/parmanand-ray" },
    { platform: "linkedin", url: "https://www.linkedin.com/in/parmanand-ray/" },
    { platform: "leetcode", url: "https://leetcode.com/u/parmanand_ray/" },
    { platform: "instagram", url: "https://www.instagram.com/parmanand_ray_01" },
  ],
  // About section ke right side wale cards
  highlights: [
    {
      icon: "Code2",
      title: "Full Stack Development",
      description:
        "Responsive, scalable web apps using React, Node.js, Express.js and modern tooling.",
    },
    {
      icon: "Database",
      title: "Backend & APIs",
      description:
        "Secure REST APIs, authentication systems and database-driven apps with clean architecture.",
    },
    {
      icon: "Brain",
      title: "AI Integration",
      description:
        "Integrating intelligent features into products using modern AI APIs like Gemini.",
    },
    {
      icon: "ShieldCheck",
      title: "Secure Applications",
      description:
        "Authentication, authorization and secure development practices for reliable apps.",
    },
  ],
};

// ---------- SKILLS: category ke hisaab se group hote hain ----------
export const defaultSkills = [
  // Frontend
  { name: "JavaScript", category: "Frontend", order: 1 },
  { name: "React.js", category: "Frontend", order: 2 },
  { name: "Redux Toolkit", category: "Frontend", order: 3 },
  { name: "Tailwind CSS", category: "Frontend", order: 4 },
  { name: "HTML5", category: "Frontend", order: 5 },
  { name: "CSS3", category: "Frontend", order: 6 },
  { name: "EJS", category: "Frontend", order: 7 },
  // Backend
  { name: "Node.js", category: "Backend", order: 1 },
  { name: "Express.js", category: "Backend", order: 2 },
  { name: "PHP", category: "Backend", order: 3 },
  { name: "REST APIs", category: "Backend", order: 4 },
  { name: "JWT Auth", category: "Backend", order: 5 },
  { name: "Socket.io", category: "Backend", order: 6 },
  { name: "AJAX", category: "Backend", order: 7 },
  // Database
  { name: "MongoDB", category: "Database", order: 1 },
  { name: "MySQL", category: "Database", order: 2 },
  { name: "Mongoose", category: "Database", order: 3 },
  // Tools & Others
  { name: "Git & GitHub", category: "Tools & Others", order: 1 },
  { name: "Cloudinary", category: "Tools & Others", order: 2 },
  { name: "Gemini API", category: "Tools & Others", order: 3 },
  { name: "MVC Architecture", category: "Tools & Others", order: 4 },
  { name: "SEO Optimization", category: "Tools & Others", order: 5 },
  { name: "Core Java & DSA", category: "Tools & Others", order: 6 },
];

// ---------- PROJECTS: personal (apne) + professional (client work) ----------
export const defaultProjects = [
  // ---- Personal projects ----
  {
    title: "Talko — Real-Time Chat App",
    description:
      "Full-stack real-time chat with authentication, live online presence, image sharing, unread/read states and real-time read receipts using Socket.io.",
    image: "/projects/talko.png",
    tags: ["React", "Redux Toolkit", "Tailwind CSS", "Node.js", "Express.js", "MongoDB", "Socket.io", "Cloudinary"],
    link: "https://talko-4x7q.onrender.com/",
    github: "https://github.com/parmanand-ray/chat-app",
    category: "personal",
    featured: true,
    order: 1,
  },
  {
    title: "ProResume AI — ATS Resume Builder",
    description:
      "AI-powered resume builder that helps users create ATS-friendly resumes with AI-generated summaries and job descriptions.",
    image: "/projects/proresume.png",
    tags: ["React", "Node.js", "Express.js", "MongoDB", "JWT", "OpenAI API", "ImageKit"],
    link: "https://pro-resume-ai.onrender.com/",
    github: "https://github.com/parmanand-ray/resume-builder",
    category: "personal",
    featured: true,
    order: 2,
  },
  {
    title: "WanderLust — Room Renting Platform",
    description:
      "Room rental platform with authentication, full CRUD, image uploads and a scalable MVC architecture.",
    image: "/projects/wanderlust.jpg",
    tags: ["Node.js", "Express.js", "MongoDB", "EJS", "MVC", "Cloudinary"],
    link: "https://wonderlust-jq4y.onrender.com/",
    github: "https://github.com/parmanand-ray/wonderLust",
    category: "personal",
    featured: false,
    order: 3,
  },
  {
    title: "AI Chatbot Web App",
    description:
      "Chatbot that lets users talk to an intelligent assistant, powered by Gemini API integration.",
    image: "/projects/chatbot.png",
    tags: ["React", "Node.js", "Express.js", "Tailwind CSS", "REST API", "Gemini API"],
    link: "https://ai-chat-bot-y6lj.onrender.com/",
    github: "https://github.com/parmanand-ray/Ai-chat",
    category: "personal",
    featured: false,
    order: 4,
  },
  // ---- Professional / client projects ----
  {
    title: "Lead Sure Media",
    company: "Lead Sure Media Pvt. Ltd.",
    description:
      "High-performance agency website built with PHP, MySQL and JavaScript, SEO-optimised with dynamic features for client engagement.",
    image: "/projects/lead-sure.png",
    tags: ["PHP", "MySQL", "JavaScript", "AJAX", "SEO"],
    duration: "July 2025 — Present",
    link: "https://www.leadssure.com/",
    category: "professional",
    order: 1,
  },
  {
    title: "ISGE — IT Solutions & Consulting",
    company: "ISGE",
    description:
      "Scalable web presence for an IT consulting firm, focused on a modern UX that supports business growth.",
    image: "/projects/isge.png",
    tags: ["React", "Node.js", "Web Development"],
    duration: "2025 — 2026",
    link: "https://www.isge.in/",
    category: "professional",
    order: 2,
  },
  {
    title: "Aquatech Plus",
    company: "Aquatech Plus",
    description:
      "Professional website for a water-technology company with a product showcase and optimised performance.",
    image: "/projects/aquatech.png",
    tags: ["PHP", "MySQL", "Responsive"],
    duration: "2025 — 2026",
    link: "https://www.aquatechplus.com/",
    category: "professional",
    order: 3,
  },
  {
    title: "Bionics RO",
    company: "Bionics RO",
    description:
      "Website for a water-purification brand with product information, pricing and a customer inquiry system.",
    image: "/projects/bionics.png",
    tags: ["PHP", "MySQL", "JavaScript"],
    duration: "2025 — 2026",
    link: "https://www.bionicsro.com/",
    category: "professional",
    order: 4,
  },
  {
    title: "Asa Bella",
    company: "Asa Bella",
    description:
      "Modern storefront for a fashion & lifestyle brand with product catalogue and a user-friendly interface.",
    image: "/projects/asabella.png",
    tags: ["E-commerce", "Frontend", "Responsive"],
    duration: "2025 — 2026",
    link: "https://www.asabella.com/",
    category: "professional",
    order: 5,
  },
  {
    title: "IMTronics",
    company: "IMTronics",
    description:
      "Electronics company website showcasing products and services, backed by a PHP/MySQL admin.",
    image: "/projects/imtronics.png",
    tags: ["PHP", "MySQL", "Backend"],
    duration: "2025 — 2026",
    link: "https://www.imtronics.in/",
    category: "professional",
    order: 6,
  },
  {
    title: "Nelli Care Products",
    company: "Nelli Care Products",
    description:
      "Healthcare products website with product information, benefits and distribution network details.",
    image: "/projects/nelli.png",
    tags: ["PHP", "MySQL", "Web Design"],
    duration: "2025 — 2026",
    link: "https://www.nellifecareproducts.com/",
    category: "professional",
    order: 7,
  },
];

// Personal projects me Architecture Viewer ka data jodo (GitHub URL se match)
defaultProjects.forEach((p) => {
  if (p.category === "personal" && architectures[p.github]) p.architecture = architectures[p.github];
});

// ---------- EXPERIENCE: timeline me dikhta hai ----------
export const defaultExperiences = [
  {
    role: "Web Developer",
    company: "Lead Sure Media Pvt. Ltd.",
    period: "July 2025 — Present",
    description:
      "Develop SEO-optimised web applications using PHP, MySQL, JavaScript and AJAX across multiple client-facing production websites. Engineer backend logic and optimise database queries for performance and reliability, integrate frontend and backend end-to-end, and improve organic search visibility by restructuring page hierarchy, metadata and content architecture.",
    technologies: ["PHP", "MySQL", "JavaScript", "AJAX", "HTML", "CSS"],
    current: true,
    order: 1,
  },
  {
    role: "Web Developer Intern",
    company: "CODSOFT",
    period: "July 2024 — Aug 2024",
    description:
      "Built responsive front-end features with HTML, CSS and JavaScript, converting UI/UX requirements into functional interfaces. Developed backend modules and RESTful endpoints using Node.js, Express.js and MongoDB.",
    technologies: ["HTML", "CSS", "JavaScript", "Node.js", "Express.js", "MongoDB"],
    current: false,
    order: 2,
  },
];

// ---------- EDUCATION ----------
export const defaultEducation = [
  {
    degree: "B.Tech in Computer Science",
    institution: "Sandip University, Sijaul, Madhubani",
    period: "2021 — 2025",
    score: "CGPA: 8.4",
    order: 1,
  },
  {
    degree: "Class XII (BSEB)",
    institution: "Vishweshwar Singh Janta College, Rajnagar",
    period: "2020",
    score: "",
    order: 2,
  },
  {
    degree: "Class X (BSEB)",
    institution: "Anoop High School, Bhatsimari, Rajnagar",
    period: "2018",
    score: "",
    order: 3,
  },
];

// ---------- CERTIFICATIONS ----------
export const defaultCertifications = [
  { title: "Core Java Training", issuer: "Internshala", year: "2023", note: "Scored 91% — Top Performer", link: "", order: 1 },
  { title: "Alpha — DSA with Java", issuer: "Apna College", year: "2023", note: "", link: "", order: 2 },
  { title: "MERN Stack Development", issuer: "Apna College", year: "2024", note: "", link: "", order: 3 },
  { title: "ADCA — Advanced Diploma in Computer Applications", issuer: "Fastech Computer Academy", year: "2020", note: "", link: "", order: 4 },
];

// ---------- TESTIMONIALS ----------
export const defaultTestimonials = [
  {
    quote:
      "Parmanand consistently delivered reliable web solutions and showed strong ownership across both frontend and backend tasks. His work with PHP, MySQL, JavaScript and SEO made him a valuable contributor to the team.",
    author: "Madhu Ranjan",
    role: "Senior Developer, Lead Sure Media Pvt. Ltd.",
    avatar: "",
    order: 1,
  },
  {
    quote:
      "Parmanand demonstrated excellent learning speed and technical curiosity. He adapted quickly to real project requirements and delivered clean, responsive web experiences with attention to detail.",
    author: "Amit Verma",
    role: "Team Lead, Web Development",
    avatar: "",
    order: 2,
  },
  {
    quote:
      "Working with Parmanand was smooth because of his strong problem-solving approach and willingness to handle both UI and backend responsibilities.",
    author: "Rohit Sharma",
    role: "Software Engineer",
    avatar: "",
    order: 3,
  },
  {
    quote:
      "Parmanand built projects that combined modern technologies with real-world functionality. His MERN and AI integration work reflected both technical capability and product thinking.",
    author: "Ankit Kumar",
    role: "Project Mentor",
    avatar: "",
    order: 4,
  },
  {
    quote:
      "Parmanand approaches development with consistency and discipline. Whether improving frontend responsiveness or implementing backend logic, he focuses on delivering practical results.",
    author: "Rahul Mehta",
    role: "Web Development Manager",
    avatar: "",
    order: 5,
  },
];

// ---------- Sab kuch ek object me — frontend fallback ke liye ----------
const defaultData = {
  profile: defaultProfile,
  skills: defaultSkills,
  projects: defaultProjects,
  experiences: defaultExperiences,
  education: defaultEducation,
  certifications: defaultCertifications,
  testimonials: defaultTestimonials,
};

export default defaultData;
