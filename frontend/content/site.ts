/**
 * Centralized copy, courses, batch timings, FAQ, and academy metadata for
 * Brightway Computer Education (`frontend-revamp.md` Section 0 & 1).
 *
 * Owner can edit any text or course attribute here without touching UI components.
 * No fabricated stats, placement percentages, or fake discounts are used.
 * Items awaiting owner input are explicitly marked with `TODO(owner)`.
 */

export type CourseFlavor =
  | "bondi"
  | "grape"
  | "strawberry"
  | "tangerine"
  | "lime";

export type CourseTrack = "All" | "Diploma" | "Certificate" | "School & Coding";

export interface AcademyCourse {
  slug: string;
  code: string;
  shortName: string;
  category: string;
  track: Exclude<CourseTrack, "All">;
  flavor: CourseFlavor;
  flavorHex: string;
  title: string;
  duration: string;
  eligibility: string;
  formType: "CERT" | "NON-CERT";
  description: string;
  tools: string[];
  highlights: string[];
  syllabusModules: Array<{
    title: string;
    topics: string[];
  }>;
}

export const FLAVOR_META: Record<
  CourseFlavor,
  {
    hex: string;
    label: string;
    gradient: string;
    glow: string;
    pillBg: string;
    pillText: string;
  }
> = {
  bondi: {
    hex: "#14B8E6",
    label: "Bondi Blue",
    gradient: "from-[#14B8E6] to-[#0284C7]",
    glow: "shadow-[0_12px_32px_-8px_rgba(20,184,230,0.55)]",
    pillBg: "bg-[#14B8E6]/18 border-[#14B8E6]/40",
    pillText: "text-[#14B8E6]",
  },
  grape: {
    hex: "#6D4AFF",
    label: "Grape",
    gradient: "from-[#6D4AFF] to-[#4F46E5]",
    glow: "shadow-[0_12px_32px_-8px_rgba(109,74,255,0.55)]",
    pillBg: "bg-[#6D4AFF]/18 border-[#6D4AFF]/40",
    pillText: "text-[#A78BFA]",
  },
  strawberry: {
    hex: "#FF4F7B",
    label: "Strawberry",
    gradient: "from-[#FF4F7B] to-[#E11D48]",
    glow: "shadow-[0_12px_32px_-8px_rgba(255,79,123,0.55)]",
    pillBg: "bg-[#FF4F7B]/18 border-[#FF4F7B]/40",
    pillText: "text-[#FF4F7B]",
  },
  tangerine: {
    hex: "#FF9A3D",
    label: "Tangerine",
    gradient: "from-[#FF9A3D] to-[#EA580C]",
    glow: "shadow-[0_12px_32px_-8px_rgba(255,154,61,0.55)]",
    pillBg: "bg-[#FF9A3D]/18 border-[#FF9A3D]/40",
    pillText: "text-[#FF9A3D]",
  },
  lime: {
    hex: "#7BE05A",
    label: "Lime",
    gradient: "from-[#7BE05A] to-[#16A34A]",
    glow: "shadow-[0_12px_32px_-8px_rgba(123,224,90,0.55)]",
    pillBg: "bg-[#7BE05A]/18 border-[#7BE05A]/40",
    pillText: "text-[#7BE05A]",
  },
};

export const SITE_CONTENT = {
  academyName: "Brightway Computer Education",
  shortName: "Brightway",
  tagline: "The Right Way of Learning",
  affiliation: {
    missionName: "Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM)",
    shortCode: "RGYCSM",
    ascCode: "WB-631",
    isoBadge: "ISO 9001:2015 Certified",
    regNumber:
      "Reg No. IV/01632/2014 Public Trust Act, W.B. NCT New Delhi, Govt. of India",
    coursesUrl: "https://www.rgycsm.org/courses",
  },
  contact: {
    address: "18, Rajdanga Gold Park, Kolkata – 700 107",
    phone: "8013554924",
    email: "rgycsm.kolkata@gmail.com",
    googleMapsUrl: "https://share.google/ckM9UxaHIv8pXOjjd",
    hours: "Monday – Saturday · Morning & Evening practical lab batches",
  },
  hero: {
    headline: "Stop watching tutorials. Build the thing.",
    subheadline:
      "Hands-on computer courses in Office Accounting, Tally Prime with GST, Graphic Publishing, Python and School Computer Science at our Rajdanga Gold Park lab.",
    primaryCta: "Book a free demo class",
    secondaryCta: "See courses",
    studentPortalCta: "Student portal login",
    codeWindow: {
      filename: "first-app.py",
      lines: [
        "# Brightway Practical Lab · Centre WB-631",
        "def launch_skill(student, track):",
        '    lab = connect_terminal("1:1-workstation")',
        "    project = lab.compile(student, track)",
        "    return verify_rgycsm_certificate(project)",
        "",
        'launch_skill("You", "ADOAP + Python")',
      ],
      output: "✓ build passed · 1:1 lab terminal ready in Kolkata",
    },
    batchWidget: {
      title: "Admissions & Practical Lab",
      centreCode: "ASC Centre WB-631",
      schedule: "Mon – Sat · Morning & Evening",
      status: "Admissions open for CERT & NON-CERT tracks",
    },
    portalWidget: {
      title: "Student Self-Service Desk",
      subtitle: "Digital ID card & online Razorpay monthly fee receipts",
      sampleId: "RG24XXXX",
      samplePasscode: "XXX0000",
    },
  },
  statementParagraph:
    "Every class at Brightway happens at your own dedicated computer terminal. You don't sit in a crowded hall copying notes — you balance real GST ledgers in Tally Prime, design print-ready layouts in Photoshop and CorelDRAW, write working Python and Java programs, and graduate with a nationally verifiable RGYCSM diploma.",
  proofStrip: [
    "Affiliated to RGYCSM (rgycsm.org)",
    "Authorized Study Centre WB-631",
    "ISO 9001:2015 Certified Curriculum",
    "1:1 Dedicated Practical Lab Terminals",
    "Digital Student ID & Online Razorpay Fee Desk",
    "18, Rajdanga Gold Park, Kolkata – 700 107",
  ],
  ninetyDays: {
    heading: "Your first 90 days in the lab",
    subheading:
      "A clear, practical progression from your first keyboard shortcut to an official exam project and digital certificate.",
    steps: [
      {
        step: "01",
        period: "Weeks 1 – 3",
        title: "Command the machine & core office tools",
        summary:
          "Get comfortable with Windows OS, file architecture, high-speed document formatting in MS Word, and structured formulas in Excel.",
        codeTitle: "week-02-excel-mis.csv",
        codeSnippet: [
          "Formula: =SUMIFS(Fee_Ledger, Status, \"PAID\")",
          "PivotTable -> Monthly Summary Generated",
          "Document Layout -> Print Margins Verified",
        ],
        previewStage: "Workspace & Office Suite",
        previewDetail: "Structured spreadsheets, MIS reports & clean documents",
      },
      {
        step: "02",
        period: "Weeks 4 – 6",
        title: "Specialized track: Tally GST, DTP or Python code",
        summary:
          "Dive into your chosen specialization — computerized accounting with live GST return entries, vector and photo publishing, or object-oriented programming.",
        codeTitle: "week-05-track-lab.py",
        codeSnippet: [
          "def compute_gst_invoice(taxable_value, rate=0.18):",
          "    cgst = sgst = round(taxable_value * (rate / 2), 2)",
          "    return {'total': taxable_value + cgst + sgst}",
        ],
        previewStage: "Core Specialization",
        previewDetail: "Live GST vouchers, vector layouts, or Python/Java scripts",
      },
      {
        step: "03",
        period: "Weeks 7 – 10",
        title: "Build a real-world practical lab project",
        summary:
          "Assemble a complete company financial book, a multi-page commercial print publication, or a board-aligned SQL & Python application.",
        codeTitle: "week-09-project-check.sh",
        codeSnippet: [
          "$ brightway-lab verify --project-submission",
          "Checking balance sheet & trial balance... OK",
          "Checking practical lab assessment... PASSED",
        ],
        previewStage: "Capstone Lab Project",
        previewDetail: "Reviewed 1-on-1 by your faculty at the terminal",
      },
      {
        step: "04",
        period: "Weeks 11 – 12",
        title: "Examination, digital ledger & RGYCSM certification",
        summary:
          "Complete your practical evaluation, receive your verifiable RGYCSM mark sheet and certificate, and access all records from your Student Portal.",
        codeTitle: "week-12-certificate.json",
        codeSnippet: [
          "{",
          '  "centre": "BRIGHTWAY COMPUTER EDUCATION (WB-631)",',
          '  "affiliation": "RGYCSM · ISO 9001:2015",',
          '  "status": "CERTIFIED & VERIFIED"',
          "}",
        ],
        previewStage: "Verified Credential",
        previewDetail: "Official RGYCSM Diploma / Certificate & Student ID",
      },
    ],
  },
  batchesAndSchedule: {
    heading: "Batch timings & learning tracks",
    subheading:
      "Flexible morning and evening lab slots from Monday to Saturday so school, college, and working learners can practice without clashes.",
    modes: [
      {
        id: "weekday",
        label: "Weekday Lab Batches",
        schedule: "Monday – Friday · Morning & Evening slots",
        note: "Ideal for college students, job seekers, and diploma learners.",
      },
      {
        id: "weekend",
        label: "Saturday & Flexible Slots",
        schedule: "Monday – Saturday · Custom practical hours",
        note: "Designed for school students (Class IV–XII) and working learners.",
      },
    ],
    includedFeatures: [
      "1:1 individual computer terminal during every lab session",
      "Official RGYCSM registration & examination support (CERT track)",
      "Digital Student Portal login with instant PDF fee receipts",
      "Official printable & downloadable Student ID Card",
      "Personal doubt-clearing and board practical project guidance",
    ],
  },
  faqs: [
    {
      question: "Are Brightway certificates recognized for jobs?",
      answer:
        "Yes. Our certificate and diploma courses (ADOAP, DCAE, DDTP, RCIT) are affiliated with Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM, an ISO 9001:2015 certified national programme, Centre Code WB-631) and can be verified online.",
    },
    {
      question: "Do I need my own laptop to join a course?",
      answer:
        "No. We follow a 1:1 practical lab model at our Rajdanga Gold Park centre where every student works on an individual computer terminal during class.",
    },
    {
      question: "How do I book a demo class or apply for admission online?",
      answer:
        "You can book a free demo class or submit an online admission inquiry right from the form below, or open the full printable CERT / NON-CERT Admission Form page.",
    },
    {
      question: "Which school boards do you cover for Class IV–XII Computer Science?",
      answer:
        "We provide practical and theoretical coaching aligned with ICSE/ISC (Java, BlueJ), CBSE (Python, SQL, Informatics Practices, Computer Science), and West Bengal Board curricula.",
    },
    {
      question: "How do enrolled students pay monthly fees and get receipts?",
      answer:
        "Enrolled students sign in to the Student Portal using their Student ID and passcode to pay online via Razorpay (UPI, Cards, NetBanking) or at the centre desk, and can download official PDF invoices anytime.",
    },
  ],
  todosForOwner: [
    "TODO(owner): Add real classroom & computer lab photographs to /public/img/ when available",
    "TODO(owner): Add real student capstone project showcases & screenshots for Quick Look gallery",
    "TODO(owner): Add faculty / mentor portraits and bio lines if you wish to display a Mentors section",
    "TODO(owner): Add verified student testimonials / quotes for the iMessage Student Voices thread",
  ],
};

export const ACADEMY_COURSES: AcademyCourse[] = [
  {
    slug: "adoap",
    code: "ADOAP",
    shortName: "Office & Accounting",
    category: "RGYCSM Advance Diploma",
    track: "Diploma",
    flavor: "bondi",
    flavorHex: "#14B8E6",
    title: "Advance Diploma in Office Accounting & Publishing",
    duration: "12 Months (2 Semesters)",
    eligibility: "10th Standard & Above",
    formType: "CERT",
    description:
      "Comprehensive 2-semester RGYCSM flagship program combining office automation, computerized financial accounting with GST, and professional graphic desktop publishing.",
    tools: [
      "Windows OS",
      "MS Word",
      "MS Excel",
      "PowerPoint",
      "MS Access",
      "Tally Prime + GST",
      "Adobe Photoshop",
      "CorelDRAW",
      "PageMaker",
      "HTML & Internet",
    ],
    highlights: [
      "Sem 1: Computer Fundamentals, Windows OS, MS Office (Word, Excel, PowerPoint, Access), HTML & Internet",
      "Sem 2: Financial Accounting, Tally Prime with GST, Adobe Photoshop, CorelDRAW, PageMaker & Project Work",
      "RGYCSM Nationally Verified Advance Diploma Certificate",
      "1:1 Practical Lab Terminal Training",
    ],
    syllabusModules: [
      {
        title: "Semester 1 · Office Automation & Web Basics",
        topics: [
          "Computer Fundamentals, Hardware/Software & Windows Operating System",
          "Microsoft Word — Professional documentation, mail merge & page layouts",
          "Microsoft Excel — Formulas, functions, charts, PivotTables & MIS sheets",
          "Microsoft PowerPoint & MS Access relational database basics",
          "HTML structure, internet workflows & digital communication",
        ],
      },
      {
        title: "Semester 2 · Tally Prime GST & Graphic Publishing",
        topics: [
          "Financial accounting fundamentals, ledger creation & voucher entry",
          "Tally Prime with live GST billing, inventory, payroll & tax reports",
          "Adobe Photoshop — Photo retouching, compositing & colour correction",
          "CorelDRAW & PageMaker — Logos, brochures, multi-page print layouts",
          "Practical lab examination & project portfolio",
        ],
      },
    ],
  },
  {
    slug: "dcae",
    code: "DCAE",
    shortName: "Tally & GST Expert",
    category: "RGYCSM Accounting Diploma",
    track: "Diploma",
    flavor: "tangerine",
    flavorHex: "#FF9A3D",
    title: "Diploma in Computer Accounting Expert",
    duration: "9 – 12 Months",
    eligibility: "10th / 12th & Commerce Learners",
    formType: "CERT",
    description:
      "Job-oriented computerized accounting and taxation diploma accredited under RGYCSM for corporate bookkeeping, GST return filing, and business analytics.",
    tools: [
      "Tally Prime",
      "GST Filing",
      "Advanced Excel",
      "MIS Reporting",
      "E-Way Bill",
      "Payroll & Banking",
      "MS Office Suite",
    ],
    highlights: [
      "Computer Fundamentals, Windows OS & Complete MS Office Productivity Suite",
      "Advanced Excel Spreadsheets, MIS Reporting & Business Formulas",
      "Financial Accounting, Inventory Management & Tally Prime with Live GST Filing",
      "Banking, Payroll, E-Way Bill & Practical Accounting Project",
    ],
    syllabusModules: [
      {
        title: "Module 1 · Business Office & Advanced Excel",
        topics: [
          "Windows OS, file management & MS Word business correspondence",
          "Advanced Excel — VLOOKUP/XLOOKUP, conditional formatting & MIS dashboards",
          "Spreadsheet auditing and financial calculation templates",
        ],
      },
      {
        title: "Module 2 · Computerized Accounting & Tally Prime with GST",
        topics: [
          "Company creation, chart of accounts, inventory & cost centres",
          "GST setup, CGST/SGST/IGST invoicing, e-Way Bill & return summaries",
          "Bank reconciliation, payroll processing & final balance sheet project",
        ],
      },
    ],
  },
  {
    slug: "ddtp",
    code: "DDTP",
    shortName: "Graphic & DTP",
    category: "RGYCSM Publishing Diploma",
    track: "Diploma",
    flavor: "strawberry",
    flavorHex: "#FF4F7B",
    title: "Diploma in Desktop Publishing & Graphic Design",
    duration: "6 Months",
    eligibility: "10th Standard & Creative Learners",
    formType: "CERT",
    description:
      "Specialized practical diploma in print media, digital photo retouching, vector illustration, and commercial publishing tools.",
    tools: [
      "Adobe Photoshop",
      "CorelDRAW",
      "Adobe PageMaker",
      "MS Word",
      "Print Pre-Press",
      "Typography",
    ],
    highlights: [
      "Computer Fundamentals, OS & MS Word Document Formatting",
      "Adobe Photoshop — Photo Retouching, Color Grading & Banner Design",
      "CorelDRAW — Vector Logo Design, Brochures, Packaging & Print Layouts",
      "Adobe PageMaker — Book, Newspaper & Multi-Page Publication Design",
    ],
    syllabusModules: [
      {
        title: "Module 1 · Digital Imaging with Adobe Photoshop",
        topics: [
          "Layers, masks, selection tools & non-destructive photo retouching",
          "Color grading, social media creatives, posters & banner design",
        ],
      },
      {
        title: "Module 2 · Vector Illustration & Print Publishing",
        topics: [
          "CorelDRAW vector drawing, brand identities, visiting cards & packaging",
          "Adobe PageMaker master pages, book/magazine layout & print export",
        ],
      },
    ],
  },
  {
    slug: "rcit-dca",
    code: "RCIT / DCA",
    shortName: "IT Foundation",
    category: "RGYCSM Foundation Certificate",
    track: "Certificate",
    flavor: "lime",
    flavorHex: "#7BE05A",
    title: "Certificate in Information Technology & Computer Applications",
    duration: "3 – 6 Months",
    eligibility: "All Students & Beginners",
    formType: "CERT",
    description:
      "Foundational computer literacy and office application certification designed for school/college students and first-time computer learners.",
    tools: [
      "Windows 10/11",
      "MS Word",
      "MS Excel",
      "MS PowerPoint",
      "Internet & Email",
      "Digital Payments",
    ],
    highlights: [
      "Computer Architecture, Operating Systems & File Management",
      "Microsoft Word, Excel & PowerPoint Presentation Mastery",
      "Internet Navigation, Email Etiquette, Digital Payments & Cyber Safety",
      "RGYCSM Official Certificate upon Examination Completion",
    ],
    syllabusModules: [
      {
        title: "Core Foundation & Office Productivity",
        topics: [
          "Hardware, operating systems, folders & typing accuracy",
          "MS Word document creation, tables & formatting",
          "MS Excel worksheets, charts & everyday calculations",
          "MS PowerPoint slide decks, internet search, email & cyber safety",
        ],
      },
    ],
  },
  {
    slug: "python-cs",
    code: "PYTHON & CS (CLASS IV–XII)",
    shortName: "Python, Java & CS",
    category: "Academic & Programming Track",
    track: "School & Coding",
    flavor: "grape",
    flavorHex: "#6D4AFF",
    title: "Python Programming, C/C++, Java & School Computer Science",
    duration: "Academic Session",
    eligibility: "Class IV to Class XII (ICSE / CBSE / WB Board)",
    formType: "NON-CERT",
    description:
      "Dedicated board-aligned practical coaching in Python, Java, C++, SQL, and Computer Applications for school and higher-secondary students.",
    tools: [
      "Python 3",
      "Java (BlueJ)",
      "C / C++",
      "MySQL / SQL",
      "Data Structures",
      "OOP",
      "HTML / Web",
    ],
    highlights: [
      "Python Programming, Data Structures, Object-Oriented Programming & SQL",
      "ICSE (Java / BlueJ), CBSE (Python / Informatics Practices) & WB Board Curriculum",
      "Hands-On Coding Lab Sessions & Board Project Guidance",
      "Regular Assessments & Individual Doubt-Clearing Mentorship",
    ],
    syllabusModules: [
      {
        title: "Track A · CBSE Python, Informatics Practices & SQL",
        topics: [
          "Python syntax, control flow, functions, lists, dictionaries & file handling",
          "Data structures, Pandas/Matplotlib basics (IP) & relational MySQL queries",
          "Board practical file preparation & viva readiness",
        ],
      },
      {
        title: "Track B · ICSE / ISC Java (BlueJ), C++ & Foundation Coding",
        topics: [
          "Object-oriented programming in Java: classes, constructors, arrays & strings",
          "C/C++ logic building, loops, pointers & algorithmic problem solving",
          "Regular terminal tests and school project mentorship",
        ],
      },
    ],
  },
];

/**
 * Legacy export alias so `/courses` or any other route importing `rgycsmCourses`
 * from `@/app/page` or `@/content/site` continues working without breaking changes.
 */
export const rgycsmCourses = ACADEMY_COURSES;
