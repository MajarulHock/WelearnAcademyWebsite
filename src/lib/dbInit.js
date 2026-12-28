import { createConnection } from './dbConnect.js';

export async function initDatabase() {
  const db = await createConnection();

  // 1. Courses Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      duration VARCHAR(50) DEFAULT '12 Months',
      mode VARCHAR(50) DEFAULT 'Hybrid',
      price DECIMAL(10,2) DEFAULT 499.00,
      rating DECIMAL(3,2) DEFAULT 4.8,
      enrolled_count INT DEFAULT 200,
      description TEXT,
      topics TEXT,
      status VARCHAR(20) DEFAULT 'Published',
      image_url VARCHAR(255) DEFAULT '/images/course-slide/computer.png',
      badge VARCHAR(100) DEFAULT 'JOB READY',
      badge_color VARCHAR(50) DEFAULT 'orange',
      salary_range VARCHAR(100) DEFAULT '₹4 - 10 LPA',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Ensure extra columns exist
  const alterColumns = [
    { col: 'image_url', spec: "VARCHAR(255) DEFAULT '/images/course-slide/computer.png'" },
    { col: 'badge', spec: "VARCHAR(100) DEFAULT 'JOB READY'" },
    { col: 'badge_color', spec: "VARCHAR(50) DEFAULT 'orange'" },
    { col: 'salary_range', spec: "VARCHAR(100) DEFAULT '₹4 - 10 LPA'" }
  ];

  for (const { col, spec } of alterColumns) {
    try {
      await db.query(`ALTER TABLE courses ADD COLUMN ${col} ${spec}`);
    } catch (e) {
      /* column already exists */
    }
  }

  // Official 2026 Website Courses from We_Learn_Website_Course_Content_2026.docx
  const officialCourses = [
    {
      title: "Certificate in Office Automation & Artificial Intelligence",
      category: "Office & AI",
      duration: "4 Months",
      mode: "Hybrid",
      price: 299.00,
      rating: 4.8,
      enrolled_count: 240,
      description: "Build strong digital foundations. Master modern office tools. Start working with AI. High-impact foundation course covering MS Office, Google Workspace, cloud documentation, and AI tools.",
      topics: "Computer Fundamentals, Operating Systems, File Management & Documentation, MS Word, MS Excel, MS PowerPoint, Google Docs, Google Sheets, Google Forms, Google Slides, Computer Hardware Fundamentals, AI Tools, Soft Skills, Communicative English",
      status: "Published",
      image_url: "/images/course-slide/computer.png",
      badge: "FAST TRACK 4M",
      badge_color: "blue",
      salary_range: "₹2.5 - 5 LPA"
    },
    {
      title: "Diploma in E-Commerce & Digital Marketing",
      category: "Digital Marketing",
      duration: "12 Months",
      mode: "Hybrid",
      price: 699.00,
      rating: 4.9,
      enrolled_count: 380,
      description: "Learn how modern brands grow, sell and build an audience online. Master WordPress store creation, SEO, Google Ads, Meta Ads, social media marketing, content creation, and AI marketing tools.",
      topics: "Computer & Cloud Essentials, E-Commerce & Digital Marketing Fundamentals, WordPress & WooCommerce Store Creation, Canva & Photoshop Design, SEO & Blogging, Social Media Marketing, Affiliate & Email Marketing, Performance Marketing (Google Ads & Meta Ads)",
      status: "Published",
      image_url: "/images/banner_2_ecommerce_analytics.png",
      badge: "HIGH DEMAND 2026",
      badge_color: "orange",
      salary_range: "₹3.5 - 8 LPA"
    },
    {
      title: "Diploma in Data Analysis",
      category: "Data & Analytics",
      duration: "12 Months",
      mode: "Hybrid",
      price: 799.00,
      rating: 4.9,
      enrolled_count: 420,
      description: "Turn raw data into insights, dashboards and business decisions. Master Advanced Excel, Python programming, Pandas, NumPy, SQL relational databases, and interactive Power BI business dashboards.",
      topics: "Data Analysis Lifecycle, Advanced Excel Automation, Python Programming for Analytics, Pandas & NumPy Data Processing, SQL Relational Database Queries, Power BI & DAX Executive Dashboards, ChatGPT Code Interpreter",
      status: "Published",
      image_url: "/images/banner_3_data_analysis_dashboard.png",
      badge: "POPULAR CHOICE",
      badge_color: "purple",
      salary_range: "₹4.5 - 10 LPA"
    },
    {
      title: "Diploma in Web Design & Development",
      category: "Web Development",
      duration: "12 Months",
      mode: "Hybrid",
      price: 899.00,
      rating: 4.8,
      enrolled_count: 510,
      description: "From your first webpage to building modern interactive web applications. Master UI/UX in Figma, HTML5, CSS3, Tailwind CSS, JavaScript (ES6+), ReactJS, PHP server-side scripting, and MySQL database management.",
      topics: "UI/UX & Figma Design Workflow, HTML5 & CSS3 Responsive Design, Tailwind CSS & Bootstrap 5, JavaScript (ES6+), ReactJS Component Architecture, PHP Server-Side Scripting, MySQL Database Engineering, Git & Cloud Hosting",
      status: "Published",
      image_url: "/images/course-slide/Coding.png",
      badge: "FLAGSHIP PROGRAM",
      badge_color: "green",
      salary_range: "₹4 - 9 LPA"
    },
    {
      title: "Diploma in Financial Accounting",
      category: "Finance & Taxation",
      duration: "12 Months",
      mode: "Hybrid",
      price: 649.00,
      rating: 4.8,
      enrolled_count: 360,
      description: "Master practical accounting with TallyPrime, GST and modern business tools. Cover accounting principles, finalization, GST compliance, BRS, E-Way Bills, corporate payroll, and statutory deductions.",
      topics: "Accounting Principles & Double Entry, Financial Statement Finalization, Computerized Accounting with TallyPrime ERP, GST Accounting & Returns, Bank Reconciliation (BRS), E-Way Bill Compliance, Corporate Payroll & Statutory Deductions (EPF, ESI, TDS)",
      status: "Published",
      image_url: "/images/course-slide/Accounting.png",
      badge: "CAREER ESSENTIAL",
      badge_color: "orange",
      salary_range: "₹3 - 7 LPA"
    },
    {
      title: "Diploma in Taxation & Audit",
      category: "Finance & Taxation",
      duration: "12 Months",
      mode: "Hybrid",
      price: 699.00,
      rating: 4.9,
      enrolled_count: 290,
      description: "Build practical knowledge of Income Tax, GST, TDS, TCS, EPFO, ESIC and Audit procedures. Master ITR filing, tax deductions, balance sheet analysis, and audit documentation.",
      topics: "Income Tax Law & ITR Preparation, GST Registration & Return Filing, Tax Deductions & Calculations under IT Law, TDS & TCS Compliance, Balance Sheet Analysis & Interpretation, Professional Tax Filing, EPFO & ESIC Compliance, Audit Concepts & Reports",
      status: "Published",
      image_url: "/images/web-finance.png",
      badge: "CAREER SPECIAL",
      badge_color: "blue",
      salary_range: "₹3.5 - 8.5 LPA"
    },
    {
      title: "Diploma in Hardware, Networking & Server Administration",
      category: "IT Infrastructure",
      duration: "12 Months",
      mode: "Hybrid",
      price: 699.00,
      rating: 4.7,
      enrolled_count: 230,
      description: "Learn to build, troubleshoot, secure and manage modern IT infrastructure. Master hardware assembly, BIOS/UEFI, networking (LAN/WAN, Routers, Switches, Firewalls), and Windows/Linux server administration.",
      topics: "Motherboards, CPU, RAM, SMPS & Storage (SSD/NVMe/RAID), PC Assembly & Hardware Troubleshooting, LAN/WAN Topologies, OSI & TCP/IP, Routers, Switches, Firewalls & Subnetting, Server Administration (Active Directory, DNS, DHCP, Virtualization)",
      status: "Published",
      image_url: "/images/banner_4_cyberSecurity.png",
      badge: "TECH MASTER",
      badge_color: "cyan",
      salary_range: "₹3.5 - 7.5 LPA"
    },
    {
      title: "AI Career Growth & Business Automation Program",
      category: "Artificial Intelligence",
      duration: "6 Months",
      mode: "Hybrid",
      price: 599.00,
      rating: 5.0,
      enrolled_count: 620,
      description: "Learn AI. Build Workflows. Automate Business. Accelerate Your Career. Master prompt engineering, n8n automations, AI content pipelines, and autonomous AI agents.",
      topics: "AI Fundamentals & Prompt Engineering, Leading AI Platforms (ChatGPT, Gemini, Claude, Perplexity), Prompt Libraries & Productivity Frameworks, AI Content Creation & Automated Content Workflows, Business Process Automation using n8n, Autonomous AI Agents, Portfolio Showcase",
      status: "Published",
      image_url: "/images/banner_4_ai_robotics.png",
      badge: "HIGH DEMAND 2026",
      badge_color: "purple",
      salary_range: "₹5 - 12 LPA"
    },
    {
      title: "Corporate Grooming & Professional Leadership",
      category: "Career & Communication",
      duration: "3 Months",
      mode: "Hybrid",
      price: 349.00,
      rating: 4.9,
      enrolled_count: 450,
      description: "Build the confidence, communication and professional mindset to succeed in the workplace. Master management skills, communicative English, business strategy, and world-class productivity frameworks.",
      topics: "Personality & Attitude Development, Communication & Self-Grooming, Career & Corporate Readiness, Sales & Marketing Strategy, Problem-Solving & Decision-Making, Mind Reprogramming & Flowstate, Public Speaking & Mock Interviews, Productivity Frameworks (Ikigai, SWOT, Pareto, Eisenhower, Kaizen)",
      status: "Published",
      image_url: "/images/banner_6_corporate_grooming.png",
      badge: "EXECUTIVE PRESENCE",
      badge_color: "yellow",
      salary_range: "Skill Add-on"
    },
    {
      title: "Cybersecurity Bootcamp",
      category: "Bootcamps",
      duration: "4 Weeks",
      mode: "Weekend Intensive",
      price: 299.00,
      rating: 4.8,
      enrolled_count: 310,
      description: "Understand the fundamentals of cybersecurity, threat vectors, network security, ethical hacking concepts, and digital defense systems.",
      topics: "Foundations of Cyber Threat Landscape, Network Security & Vulnerability Basics, Ethical Hacking Concepts & Penetration Testing, Live Demonstrations & Security Case Studies, Cybersecurity Career Pathways",
      status: "Published",
      image_url: "/images/banner_4_cyberSecurity.png",
      badge: "BOOTCAMP",
      badge_color: "red",
      salary_range: "₹4 - 10 LPA"
    },
    {
      title: "Artificial Intelligence Bootcamp",
      category: "Bootcamps",
      duration: "4 Weeks",
      mode: "Weekend Intensive",
      price: 299.00,
      rating: 4.9,
      enrolled_count: 390,
      description: "Start your journey into AI, machine learning, prompt engineering, and intelligent systems with hands-on practice.",
      topics: "Understanding Artificial Intelligence & Neural Concepts, Basics of Machine Learning & Data Thinking, AI Tools & Industry Applications (ChatGPT, Gemini, Claude), Data & Model Thinking for Workflows, Future Career Scope in AI",
      status: "Published",
      image_url: "/images/Artificial-Intelligence-bootcamp.png",
      badge: "BOOTCAMP",
      badge_color: "purple",
      salary_range: "₹5 - 12 LPA"
    }
  ];

  // Seed / Sync official courses
  const [courseRows] = await db.query('SELECT COUNT(*) as count FROM courses');
  if (courseRows[0].count === 0 || courseRows[0].count < officialCourses.length) {
    for (const c of officialCourses) {
      const [existing] = await db.query('SELECT id FROM courses WHERE title = ?', [c.title]);
      if (existing.length === 0) {
        await db.query(`
          INSERT INTO courses (title, category, duration, mode, price, rating, enrolled_count, description, topics, status, image_url, badge, badge_color, salary_range)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          c.title, c.category, c.duration, c.mode, c.price, c.rating, c.enrolled_count,
          c.description, c.topics, c.status, c.image_url, c.badge, c.badge_color, c.salary_range
        ]);
      } else {
        await db.query(`
          UPDATE courses SET category = ?, duration = ?, mode = ?, price = ?, rating = ?, enrolled_count = ?, description = ?, topics = ?, status = ?, image_url = ?, badge = ?, badge_color = ?, salary_range = ?
          WHERE id = ?
        `, [
          c.category, c.duration, c.mode, c.price, c.rating, c.enrolled_count,
          c.description, c.topics, c.status, c.image_url, c.badge, c.badge_color, c.salary_range,
          existing[0].id
        ]);
      }
    }
  }

  // 2. Students Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      phone VARCHAR(50),
      course_enrolled VARCHAR(255),
      progress_percentage INT DEFAULT 0,
      status VARCHAR(20) DEFAULT 'Active',
      registration_date DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  const [studentRows] = await db.query('SELECT COUNT(*) as count FROM students');
  if (studentRows[0].count === 0) {
    await db.query(`
      INSERT INTO students (name, email, phone, course_enrolled, progress_percentage, status, registration_date) VALUES
      ('Aarav Sharma', 'aarav.sharma@example.com', '+91 9876543210', 'AI Career Growth & Business Automation Program', 85, 'Active', '2026-07-10'),
      ('Priya Mukherjee', 'priya.m@example.com', '+91 9812345678', 'Diploma in Web Design & Development', 92, 'Active', '2026-06-15'),
      ('Rohan Roy', 'rohan.roy@example.com', '+91 9765432109', 'Diploma in Data Analysis', 45, 'Active', '2026-08-01'),
      ('Ananya Das', 'ananya.das@example.com', '+91 9654321098', 'Diploma in Financial Accounting', 100, 'Completed', '2026-05-20'),
      ('Vikram Patel', 'vikram.patel@example.com', '+91 9543210987', 'Cybersecurity Bootcamp', 15, 'Pending', '2026-08-18')
    `);
  }

  // 3. About Info Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS about_info (
      id INT AUTO_INCREMENT PRIMARY KEY,
      section_key VARCHAR(50) UNIQUE DEFAULT 'main',
      title VARCHAR(255) NOT NULL,
      subtitle VARCHAR(255),
      content TEXT,
      mission TEXT,
      vision TEXT,
      stats_json TEXT,
      banner_url VARCHAR(255) DEFAULT '/uploads/award_hero.png',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  const [aboutRows] = await db.query('SELECT COUNT(*) as count FROM about_info');
  if (aboutRows[0].count === 0) {
    await db.query(`
      INSERT INTO about_info (section_key, title, subtitle, content, mission, vision, stats_json, banner_url) VALUES
      (
        'main',
        'We Learn. We Assist. We Grow.',
        'WeLearn Academy is a premier technology institute offering 2026 industry-aligned diplomas, AI bootcamps, and professional career programs.',
        'Founded with a mission to bridge the gap between academic learning and industry demands, WeLearn Academy provides practical, 1:1 lab-guided education with experienced faculties. Our curricula reflect the latest 2026 tech developments in AI, Full Stack Development, Data Analysis, Taxation, Networking, and E-Commerce.',
        'To deliver accessible, world-class technical education that enables learners to build meaningful tech careers.',
        'To become the leading global learning hub for future software engineers, data analysts, AI automation experts, and finance professionals.',
        '[{"label":"Learners Trained","value":"15,000+"},{"label":"Hiring Partners","value":"350+"},{"label":"Placement Rate","value":"94%"},{"label":"Expert Mentors","value":"80+"}]',
        '/uploads/award_hero.png'
      )
    `);
  }

  // 4. Bootcamps Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS bootcamps (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      duration VARCHAR(50),
      seats INT DEFAULT 25,
      price DECIMAL(10,2),
      description TEXT,
      status VARCHAR(20) DEFAULT 'Active',
      image_url VARCHAR(255) DEFAULT '/images/Artificial-Intelligence-bootcamp.png'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  const [bootcampRows] = await db.query('SELECT COUNT(*) as count FROM bootcamps');
  if (bootcampRows[0].count === 0) {
    await db.query(`
      INSERT INTO bootcamps (title, duration, seats, price, description, status, image_url) VALUES
      ('Artificial Intelligence Bootcamp', '4 Weeks', 30, 299.00, 'Start your journey into AI, machine learning, prompt engineering, and intelligent systems with hands-on practice.', 'Active', '/images/Artificial-Intelligence-bootcamp.png'),
      ('Cybersecurity Bootcamp', '4 Weeks', 25, 299.00, 'Understand the fundamentals of cybersecurity, threat vectors, network security, ethical hacking concepts, and digital defense systems.', 'Active', '/images/banner_4_cyberSecurity.png')
    `);
  }

  // 5. Admin Users Table (RBAC)
  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(100) DEFAULT 'Administrator',
      role VARCHAR(50) DEFAULT 'viewer',
      is_active TINYINT(1) DEFAULT 1,
      last_login DATETIME NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Safe migrations for existing admin_users table
  const adminAlterColumns = [
    { col: 'is_active', spec: 'TINYINT(1) DEFAULT 1' },
    { col: 'last_login', spec: 'DATETIME NULL' },
  ];
  for (const { col, spec } of adminAlterColumns) {
    try {
      await db.query(`ALTER TABLE admin_users ADD COLUMN ${col} ${spec}`);
    } catch (e) {
      /* column already exists */
    }
  }

  // Normalize legacy 'Administrator' label to 'super_admin'
  try {
    await db.query("UPDATE admin_users SET role = 'super_admin' WHERE role = 'Administrator' OR role = 'admin'");
  } catch (e) {
    /* ignore */
  }

  // Seed all 6 role-based accounts (only if username does not already exist)
  const bcrypt = await import('bcryptjs');
  const seededUsers = [
    { username: 'admin', email: 'admin@welearn.com', password: 'admin123', name: 'System Administrator', role: 'super_admin' },
    { username: 'academic', email: 'academic@welearn.com', password: 'academic123', name: 'Academic Manager', role: 'academic_manager' },
    { username: 'counselor', email: 'counselor@welearn.com', password: 'counselor123', name: 'Admissions Counselor', role: 'admissions' },
    { username: 'editor', email: 'editor@welearn.com', password: 'editor123', name: 'Content Editor', role: 'content_editor' },
    { username: 'mentor', email: 'mentor@welearn.com', password: 'mentor123', name: 'Lead Instructor', role: 'instructor' },
    { username: 'auditor', email: 'auditor@welearn.com', password: 'auditor123', name: 'Management Auditor', role: 'viewer' },
  ];

  for (const u of seededUsers) {
    const [existing] = await db.query('SELECT id FROM admin_users WHERE username = ? OR email = ? LIMIT 1', [u.username, u.email]);
    if (existing.length === 0) {
      const hashedPassword = bcrypt.default.hashSync(u.password, 10);
      await db.query(
        'INSERT INTO admin_users (username, email, password, name, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [u.username, u.email, hashedPassword, u.name, u.role]
      );
    }
  }

  // 6. Admin Audit Logs Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      username VARCHAR(100),
      user_role VARCHAR(50),
      action VARCHAR(50) NOT NULL,
      entity_type VARCHAR(50) NOT NULL,
      entity_id VARCHAR(50) NULL,
      summary VARCHAR(500),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  return { success: true, message: 'Database updated successfully with RBAC users, audit logs, and official 2026 WeLearn schema.' };
}
