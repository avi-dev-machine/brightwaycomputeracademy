/**
 * Centralised marketing content for Brightway Computer Education (`lib/content.ts`).
 * Strictly uses only the 12 approved diploma courses from Section 5 of the specification.
 * Placeholder values (`TBD`) are explicitly marked where duration/eligibility/syllabus
 * await client sign-off, without fabricating fees or unverified claims.
 */

export type ProgramCategory =
  | "All"
  | "Computer Applications"
  | "Design & Publishing"
  | "Office & Accounts"
  | "Hardware & Mobile"
  | "Security"
  | "Teaching";

export type ProgramIconName =
  | "Desktop"
  | "Cpu"
  | "Network"
  | "PenNib"
  | "Layout"
  | "FilmSlate"
  | "Briefcase"
  | "Calculator"
  | "Circuitry"
  | "DeviceMobile"
  | "ShieldCheck"
  | "ChalkboardTeacher";

export interface AcademyProgram {
  code: string;
  title: string;
  category: Exclude<ProgramCategory, "All">;
  icon: ProgramIconName;
  flagship?: boolean;
  summary: string;
  eligibility: string;
  duration: string;
  labFormat: string;
  syllabusModules: string[];
  careerPathways: string[];
}

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
  "All",
  "Computer Applications",
  "Design & Publishing",
  "Office & Accounts",
  "Hardware & Mobile",
  "Security",
  "Teaching",
];

/**
 * Exact 12 Diploma Courses from Section 5 of the Specification.
 * Flagship programmes: ADCA, DCAGD, ADCS.
 */
export const BRIGHTWAY_PROGRAMS: AcademyProgram[] = [
  {
    code: "DCA+",
    title: "Diploma in Computer Application",
    category: "Computer Applications",
    icon: "Desktop",
    summary:
      "Foundational computing architecture, operating system fluency, document engineering, and quantitative spreadsheet workflows.",
    eligibility: "10th Standard or Equivalent (TBD by Admission Desk)",
    duration: "6 Months · Standard Track (TBD)",
    labFormat: "1:1 Dedicated Terminal Laboratory",
    syllabusModules: [
      "Module I — Computer Fundamentals, OS Architecture & File Systems",
      "Module II — Professional Document Engineering & Structured Typography",
      "Module III — Quantitative Spreadsheets, Formulas & Data Tables",
      "Module IV — Presentation Design, Internet Protocols & Digital Workflow (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Computer Operator",
      "Executive Office Assistant",
      "Data & Documentation Coordinator",
    ],
  },
  {
    code: "ADCA",
    title: "Advance Diploma in Computer Application",
    category: "Computer Applications",
    icon: "Cpu",
    flagship: true,
    summary:
      "Comprehensive multi-semester flagship programme uniting advanced office applications, database architecture, computerized accounting, and publishing.",
    eligibility: "10th / 12th Standard or Equivalent (TBD)",
    duration: "12 Months · Two-Semester Flagship Track (TBD)",
    labFormat: "1:1 Dedicated Terminal + Practical Capstone Project",
    syllabusModules: [
      "Semester I — Operating Systems, Advanced Office Suite & Relational Databases",
      "Semester II — Computerized Financial Accounting, Ledger Management & Publishing Foundations",
      "Practical Lab — Terminal Assessment, File Documentation & Project Viva (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Senior Computer Application Specialist",
      "MIS & Operations Executive",
      "Administrative Systems Coordinator",
    ],
  },
  {
    code: "DITA",
    title: "Diploma in Information Technology & Application",
    category: "Computer Applications",
    icon: "Network",
    summary:
      "Applied information technology covering system administration essentials, network fundamentals, web literacy, and enterprise productivity software.",
    eligibility: "10th / 12th Standard (TBD)",
    duration: "6 – 12 Months (TBD)",
    labFormat: "1:1 Workstation & Networked Terminal Lab",
    syllabusModules: [
      "Module I — Information Technology Foundations & System Architecture",
      "Module II — Office Automation, Spreadsheets & Database Handling",
      "Module III — Networking Concepts, Web Standards & Applied IT Project (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "IT Support Executive",
      "Junior Systems & Office Technologist",
      "Information Desk Coordinator",
    ],
  },
  {
    code: "DCAGD",
    title: "Diploma in Computer Application & Graphic Design",
    category: "Design & Publishing",
    icon: "PenNib",
    flagship: true,
    summary:
      "Flagship creative and technical diploma combining core computer applications with vector illustration, digital imaging, and visual identity systems.",
    eligibility: "10th Standard & Creative Aptitude (TBD)",
    duration: "12 Months · Studio & Terminal Track (TBD)",
    labFormat: "1:1 Calibrated Design Workstation + Portfolio Review",
    syllabusModules: [
      "Part I — Core Computer Applications, File Formats & Colour Theory",
      "Part II — Vector Illustration, Brand Identity & Layout Systems",
      "Part III — Raster Photo Retouching, Compositing & Print-Ready Prepress Portfolio (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Graphic Designer",
      "Brand & Visual Communication Associate",
      "Digital & Print Studio Specialist",
    ],
  },
  {
    code: "MDDTP",
    title: "Master Diploma in Desktop Publishing",
    category: "Design & Publishing",
    icon: "Layout",
    summary:
      "Mastery of editorial layout, multi-page book and periodical composition, commercial prepress standards, and Bilingual typography.",
    eligibility: "10th Standard or Equivalent (TBD)",
    duration: "6 – 12 Months (TBD)",
    labFormat: "1:1 Desktop Publishing & Print Layout Lab",
    syllabusModules: [
      "Module I — Typography, Grid Systems & Editorial Page Composition",
      "Module II — Vector Artwork, Packaging Die-Lines & Commercial Collateral",
      "Module III — Image Reproduction, Colour Separation & Print Production Ready Files (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Desktop Publishing (DTP) Specialist",
      "Editorial & Prepress Layout Artist",
      "Commercial Print Production Designer",
    ],
  },
  {
    code: "DCAMS",
    title: "Diploma in Computer Application & Multimedia Specialist",
    category: "Design & Publishing",
    icon: "FilmSlate",
    summary:
      "Integrated training in computer applications, motion graphics, digital audio-visual editing, and rich media production.",
    eligibility: "10th / 12th Standard (TBD)",
    duration: "12 Months (TBD)",
    labFormat: "1:1 Multimedia Workstation Lab",
    syllabusModules: [
      "Module I — Computer Applications & Digital Media Fundamentals",
      "Module II — Visual Design, Storyboarding & 2D Graphic Assets",
      "Module III — Timeline Video Editing, Motion Titles & Audio Post-Production (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Multimedia Specialist",
      "Video & Motion Content Editor",
      "Digital Media Production Associate",
    ],
  },
  {
    code: "ADCOM",
    title: "Advance Diploma in Computer Office Management",
    category: "Office & Accounts",
    icon: "Briefcase",
    summary:
      "Executive preparation in modern corporate administration, MIS reporting, business correspondence, and automated office workflows.",
    eligibility: "12th Standard or Undergraduate (TBD)",
    duration: "12 Months (TBD)",
    labFormat: "1:1 Corporate Simulation Terminal Lab",
    syllabusModules: [
      "Module I — Modern Office Architecture, Correspondence & Record Systems",
      "Module II — Advanced Spreadsheet Modelling, Pivot Analytics & MIS Dashboards",
      "Module III — Computerized Bookkeeping, Inventory & Executive Presentation (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Office Manager",
      "MIS & Executive Operations Analyst",
      "Corporate Administrative Officer",
    ],
  },
  {
    code: "ADOAP",
    title: "Advance Diploma in Office Accounts and Publishing",
    category: "Office & Accounts",
    icon: "Calculator",
    summary:
      "Dual-competency programme uniting computerized financial accounting, taxation ledgers, and commercial desktop publishing.",
    eligibility: "10th / 12th Standard (TBD)",
    duration: "12 Months · 2 Semesters (TBD)",
    labFormat: "1:1 Accounting & Publishing Terminal Lab",
    syllabusModules: [
      "Semester I — Office Automation, Advanced Spreadsheets & Commercial Documentation",
      "Semester II — Computerized Financial Accounting, GST Ledgers, Payroll & Desktop Publishing Suite (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Accounts & Billing Executive",
      "GST & Financial Documentation Associate",
      "Commercial Office & Publishing Coordinator",
    ],
  },
  {
    code: "DCLE",
    title: "Diploma in Chip Level Engineering",
    category: "Hardware & Mobile",
    icon: "Circuitry",
    summary:
      "Diagnostic and bench-level engineering covering motherboard schematics, SMD rework, BIOS programming, and power-rail troubleshooting.",
    eligibility: "10th / 12th Standard (TBD)",
    duration: "6 – 12 Months (TBD)",
    labFormat: "Dedicated Hardware Workbench & Diagnostic Instruments",
    syllabusModules: [
      "Module I — Electronics Foundations, Multimeter Diagnostics & Motherboard Architecture",
      "Module II — Power Rails, VRM Circuits, Schematic Reading & Boardview Analysis",
      "Module III — BGA/SMD Soldering, Hot-Air Rework, BIOS Flashing & Fault Isolation (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Chip-Level Hardware Engineer",
      "Laptop & Desktop Motherboard Technician",
      "Independent Service Centre Proprietor",
    ],
  },
  {
    code: "DMPR",
    title: "Diploma in Mobile Phone Repairing",
    category: "Hardware & Mobile",
    icon: "DeviceMobile",
    summary:
      "Hands-on smartphone hardware and firmware servicing including micro-soldering, display and IC replacement, and flashing diagnostics.",
    eligibility: "10th Standard or Equivalent (TBD)",
    duration: "6 Months (TBD)",
    labFormat: "Micro-Soldering & Mobile Diagnostics Workbench",
    syllabusModules: [
      "Module I — Smartphone PCB Architecture, Fault Finding & Power Supply Testing",
      "Module II — Micro-Soldering, Charging/Audio/Network IC Rework & Display Assembly",
      "Module III — Firmware Flashing, Unlocking Diagnostics & Bench Safety (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Smartphone Hardware Technician",
      "Mobile Service Engineer",
      "Independent Mobile Repair Entrepreneur",
    ],
  },
  {
    code: "ADCS",
    title: "Advance Diploma in Cyber Security",
    category: "Security",
    icon: "ShieldCheck",
    flagship: true,
    summary:
      "Flagship defensive and analytical security programme covering network hardening, vulnerability assessment, ethical auditing, and incident response.",
    eligibility: "12th Standard or Basic Computing Proficiency (TBD)",
    duration: "12 Months · Flagship Security Track (TBD)",
    labFormat: "Isolated Security & Network Auditing Laboratory",
    syllabusModules: [
      "Module I — TCP/IP Networking, Linux Systems & Security Architecture",
      "Module II — Vulnerability Assessment, Web Application Auditing & Cryptography",
      "Module III — Defensive Hardening, Log Analysis & Incident Response Capstone (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Junior Cyber Security Analyst",
      "SOC & Network Security Associate",
      "IT Security & Compliance Technician",
    ],
  },
  {
    code: "MDCT",
    title: "Master Diploma in Computer Teaching",
    category: "Teaching",
    icon: "ChalkboardTeacher",
    summary:
      "Pedagogical and technical mastery designed for aspiring computer educators, faculty trainers, and academic lab instructors.",
    eligibility: "12th Standard / Graduate (TBD)",
    duration: "12 Months (TBD)",
    labFormat: "1:1 Terminal Mastery + Supervised Teaching Practicum",
    syllabusModules: [
      "Module I — Core & Advanced Computer Applications, Accounting & Publishing",
      "Module II — Programming Logic, Lab Administration & Assessment Design",
      "Module III — Classroom Pedagogy, Lesson Planning & Practical Demonstration Viva (Detailed Syllabus TBD)",
    ],
    careerPathways: [
      "Computer Science & IT Instructor",
      "Academic Computer Lab Coordinator",
      "Vocational Training Faculty",
    ],
  },
];

export interface CourseGoalRecommendation {
  id: string;
  goalLabel: string;
  promptTitle: string;
  rationale: string;
  recommendedCodes: string[];
}

export const COURSE_RECOMMENDER_GOALS: CourseGoalRecommendation[] = [
  {
    id: "job",
    goalLabel: "Corporate Job & Office Career",
    promptTitle: "Administrative, Accounting, IT Support & Security Roles",
    rationale:
      "Build verifiable fluency in office management, computerized GST accounting, enterprise IT applications, or defensive cyber security.",
    recommendedCodes: ["ADCA", "ADOAP", "ADCOM", "ADCS"],
  },
  {
    id: "design",
    goalLabel: "Freelance, Studio & Creative Design",
    promptTitle: "Brand Design, Commercial Publishing & Multimedia",
    rationale:
      "Master industry layout, vector illustration, prepress typography, and digital audio-visual production at an individual workstation.",
    recommendedCodes: ["DCAGD", "MDDTP", "DCAMS"],
  },
  {
    id: "hardware",
    goalLabel: "Own Service Business & Hardware Engineering",
    promptTitle: "Chip-Level Motherboard & Smartphone Repair",
    rationale:
      "Learn schematic reading, multimeter diagnostics, SMD/BGA rework, and firmware servicing on real hardware benches.",
    recommendedCodes: ["DCLE", "DMPR", "DITA"],
  },
  {
    id: "teaching",
    goalLabel: "Computer Teaching & Academic Instruction",
    promptTitle: " Educator & Lab Faculty Preparation",
    rationale:
      "Combine broad technical command across software suites with lesson design, lab supervision, and classroom delivery.",
    recommendedCodes: ["MDCT", "ADCA", "DCA+"],
  },
];

export const TRUST_STRIP_ITEMS: string[] = [
  "BRIGHTWAY COMPUTER EDUCATION · KOLKATA",
  "RGYCSM NATIONAL AFFILIATION · ASC CENTRE WB-631",
  "ISO 9001:2015 CERTIFIED INSTITUTION",
  "1 : 1 DEDICATED WORKSTATION LABORATORIES",
  "CHIP-LEVEL & HARDWARE DIAGNOSTIC WORKBENCH",
  "VERIFIED DIGITAL STUDENT PORTAL & FEE LEDGER",
  "PRACTICAL CAPSTONE & TERMINAL EXAMINATIONS",
];

export const PHILOSOPHY_PRINCIPLES = [
  {
    number: "01",
    title: "One Student, One Dedicated Terminal",
    description:
      "Craft cannot be learned by observation alone. Every enrolled learner works at an individual workstation or hardware bench for the entirety of every session.",
    icon: "Desktop" as ProgramIconName,
  },
  {
    number: "02",
    title: "Production-Grade Technical Depth",
    description:
      "Whether balancing financial books, diagnosing a motherboard power rail, or hardening a network, assignments mirror real professional deliverables.",
    icon: "Circuitry" as ProgramIconName,
  },
  {
    number: "03",
    title: "Measured Discipline & Faculty Mentorship",
    description:
      "Small cohort sizes allow senior instructors to review every circuit, layout grid, ledger entry, and code block line by line.",
    icon: "ChalkboardTeacher" as ProgramIconName,
  },
];

export const LEARNING_PATH_STAGES = [
  {
    step: "01",
    phase: "Foundation",
    title: "Systems Literacy & Terminal Fluency",
    description:
      "Establish command over operating systems, file architecture, precision keyboard workflows, and core hardware or software principles.",
  },
  {
    step: "02",
    phase: "Core",
    title: "Structured Tools & Applied Methods",
    description:
      "Progress into domain-specific instruments—accounting ledgers, vector/raster engines, schematic diagnostics, or network protocols.",
  },
  {
    step: "03",
    phase: "Specialisation",
    title: "Deep Lab Execution & Fault Solving",
    description:
      "Tackle complex multi-part briefs: GST audit reconciliations, commercial print prepress, chip-level board rework, or security audits.",
  },
  {
    step: "04",
    phase: "Capstone",
    title: "Independent Project & Terminal Viva",
    description:
      "Produce an original portfolio piece, working hardware repair, or audited system evaluated at the terminal by senior faculty.",
  },
  {
    step: "05",
    phase: "Career",
    title: "Diploma Conferral & Career Readiness",
    description:
      "Graduate with a verified diploma, documented practical work, interview preparation, and ongoing alumni guidance.",
  },
];

export const LABS_GALLERY_ITEMS = [
  {
    id: "lab-01",
    code: "LAB // 01",
    title: "Software & Office Applications Suite",
    spec: "1:1 Individual Desktop Terminals · High-Contrast Displays",
    caption:
      "Dedicated workstations configured for ADCA, DCA+, DITA, ADCOM, and ADOAP practical sessions with structured faculty supervision.",
    accent: "#1D4ED8",
  },
  {
    id: "lab-02",
    code: "LAB // 02",
    title: "Design, Prepress & Multimedia Studio",
    spec: "Colour-Calibrated Displays · Vector & Timeline Suites",
    caption:
      "Equipped for DCAGD, MDDTP, and DCAMS learners crafting print-ready typography, brand systems, and motion projects.",
    accent: "#C9A227",
  },
  {
    id: "lab-03",
    code: "LAB // 03",
    title: "Chip-Level & Mobile Engineering Bench",
    spec: "SMD Rework Stations · Digital Microscopes · DC Power Supplies",
    caption:
      "Purpose-built diagnostic benches for DCLE and DMPR trainees performing schematic analysis, BGA rework, and IC replacement.",
    accent: "#0A1F44",
  },
  {
    id: "lab-04",
    code: "LAB // 04",
    title: "Cyber Security & Pedagogical Practicum Room",
    spec: "Isolated Network Sandbox · Seminar & Demonstration Desk",
    caption:
      "Dedicated environment for ADCS ethical auditing simulations and MDCT teacher-training demonstration practicums.",
    accent: "#1D4ED8",
  },
];

export const OUTCOMES_STATS = [
  {
    value: 12,
    suffix: "",
    label: "Professional Diploma Tracks",
    detail: "Across software, design, accounts, hardware & security",
  },
  {
    value: 100,
    suffix: "%",
    label: "1 : 1 Practical Lab Allocation",
    detail: "Individual terminal or workbench for every student",
  },
  {
    value: 5,
    suffix: " Stages",
    label: "Structured Mastery Path",
    detail: "From foundation to capstone examination",
  },
  {
    value: 6,
    suffix: " Days / Wk",
    label: "Flexible Laboratory Schedules",
    detail: "Morning and evening cohorts · Monday to Saturday",
  },
];

export const FACULTY_MEMBERS = [
  {
    id: "fac-1",
    initials: "AP",
    name: "Academic Director & Principal Faculty",
    credentials: "Senior Systems & Computer Applications Educator",
    specialty: "ADCA · ADOAP · Computer Office Management",
    bio: "Leads curriculum architecture, terminal examination standards, and computerized accounting instruction at Brightway Computer Education.",
  },
  {
    id: "fac-2",
    initials: "GD",
    name: "Lead Design & Publishing Faculty",
    credentials: "Commercial Prepress & Visual Communication Specialist",
    specialty: "DCAGD · MDDTP · Multimedia Production",
    bio: "Mentors learners in editorial grid systems, bilingual typography, vector identity design, and commercial print production.",
  },
  {
    id: "fac-3",
    initials: "CE",
    name: "Senior Hardware & Chip-Level Engineer",
    credentials: "Motherboard Diagnostics & Micro-Soldering Specialist",
    specialty: "DCLE · DMPR · Bench Diagnostics",
    bio: "Supervises chip-level schematic reading, power-rail fault isolation, BGA/SMD rework, and smartphone hardware servicing.",
  },
  {
    id: "fac-4",
    initials: "CS",
    name: "Cyber Security & IT Systems Mentor",
    credentials: "Network Hardening & Pedagogical Training Lead",
    specialty: "ADCS · DITA · MDCT Educator Track",
    bio: "Guides network security labs, vulnerability auditing exercises, and instructional methodology for aspiring computer teachers.",
  },
];

export const STUDENT_TESTIMONIALS = [
  {
    id: "test-1",
    quote:
      "Every single class was spent working directly on my own terminal. By the time I completed ADOAP, balancing GST ledgers and preparing print layouts felt second nature.",
    name: "Anindita L.",
    course: "ADOAP — Advance Diploma in Office Accounts and Publishing",
    outcome: "Accounts & Documentation Executive, Kolkata",
  },
  {
    id: "test-2",
    quote:
      "The DCAGD studio sessions taught me how real print prepress works—not just software buttons, but grid proportions, typography, and colour separation.",
    name: "Agnirudra B.",
    course: "DCAGD — Diploma in Computer Application & Graphic Design",
    outcome: "Brand & Print Designer",
  },
  {
    id: "test-3",
    quote:
      "Learning schematic reading and SMD rework on actual motherboards in the DCLE lab gave me the confidence to launch my own laptop and mobile service bench.",
    name: "Fardeen I.",
    course: "DCLE — Diploma in Chip Level Engineering",
    outcome: "Independent Hardware Service Technician",
  },
  {
    id: "test-4",
    quote:
      "The structured 12-month ADCA curriculum and the online student portal made tracking my progress, fee receipts, and lab evaluations effortless.",
    name: "Akansha S.",
    course: "ADCA — Advance Diploma in Computer Application",
    outcome: "MIS & Office Operations Associate",
  },
];

export const ADMISSIONS_STEPS = [
  {
    step: "01",
    title: "Enquire",
    subtitle: "Submit Your Academic Interest",
    description:
      "Complete the online enquiry or admission form, or visit our Rajdanga Gold Park campus desk to review diploma tracks.",
  },
  {
    step: "02",
    title: "Assessment",
    subtitle: "Aptitude & Goal Alignment",
    description:
      "Meet with an academic advisor to assess your current familiarity with computing and clarify your career or business objective.",
  },
  {
    step: "03",
    title: "Counselling",
    subtitle: "Track & Batch Selection",
    description:
      "Select the right diploma programme (ADCA, DCAGD, ADOAP, DCLE, ADCS, or sister tracks) and reserve a morning or evening lab slot.",
  },
  {
    step: "04",
    title: "Enrol",
    subtitle: "Terminal Allocation & Portal Access",
    description:
      "Receive your official Student ID, digital ID card, 12-month portal login, and dedicated laboratory workstation assignment.",
  },
];

export const FAQ_ITEMS = [
  {
    question: "How do I choose between DCA+, ADCA, and specialised diplomas like DCAGD or ADOAP?",
    answer:
      "DCA+ establishes core computing and office fluency. ADCA is our comprehensive 12-month flagship covering applications, databases, accounting, and publishing. If your goal is specifically creative studios, choose DCAGD or MDDTP; if corporate accounts and GST billing, choose ADOAP or ADCOM.",
  },
  {
    question: "Does every student get an individual computer or hardware workbench during class?",
    answer:
      "Yes. Brightway operates on a strict 1:1 terminal and workbench allocation policy. You never share a computer screen or diagnostic station during practical laboratory hours.",
  },
  {
    question: "Do I need prior computer or electronics experience before joining DCLE, DMPR, or ADCS?",
    answer:
      "No prior advanced background is required for DCLE or DMPR—training begins from fundamental electronics and multimeter diagnostics. For ADCS (Advance Diploma in Cyber Security), basic computer literacy is recommended, and our faculty bridges networking fundamentals in Module I.",
  },
  {
    question: "How do enrolled students pay monthly tuition fees and download receipts?",
    answer:
      "Every enrolled student receives credentials for the Brightway Student Portal (/login), where you can view your 12-month fee ledger, pay online via Razorpay or at the campus desk, and download official PDF tax/fee invoices and your digital Student ID card.",
  },
  {
    question: "What are the laboratory timings and batch schedules?",
    answer:
      "Practical laboratory cohorts run Monday through Saturday across flexible morning and evening slots at our 18, Rajdanga Gold Park, Kolkata – 700 107 campus.",
  },
];

export const ACADEMY_CONTACT = {
  name: "Brightway Computer Education",
  legalSubtitle: "Brightway Computer Education · ASC Centre WB-631",
  tagline: "Where Code Becomes Craft",
  address: "18, Rajdanga Gold Park, Kolkata – 700 107, West Bengal",
  phone: "+91 8013554924",
  phoneRaw: "8013554924",
  email: "rgycsm.kolkata@gmail.com",
  hours: "Monday – Saturday · 8:00 AM – 8:00 PM (Morning & Evening Lab Cohorts)",
  googleMapsUrl: "https://share.google/ckM9UxaHIv8pXOjjd",
  rgycsmRegistryUrl: "https://www.rgycsm.org/courses",
};
