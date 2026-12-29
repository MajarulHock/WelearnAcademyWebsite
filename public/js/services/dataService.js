/**
 * WeLearn Academy - Data Service Layer
 * 
 * Industry-standard abstraction layer for retrieving and persisting data.
 * Currently backed by modular local stores, designed for seamless drop-in
 * replacement with REST / GraphQL / Supabase / MongoDB backend endpoints.
 */
import {
  siteConfig,
  stats,
  programs,
  programCategories,
  smartizenData,
  aiPlatforms,
  aiPillars,
  corporateFrameworks,
  corporateSkills,
  bootcamps,
  roadmapSteps,
  assistFeatures,
  testimonials,
  galleryItems,
  galleryCategories,
  blogs,
  blogCategories,
  events,
  faqs,
  liveActivities
} from '../../data/index.js';

export class DataService {
  /**
   * Fetch site configuration & brand metadata
   */
  static async getSiteConfig() {
    return Promise.resolve({ ...siteConfig });
  }

  /**
   * Fetch statistical counters
   */
  static async getStats() {
    return Promise.resolve([...stats]);
  }

  /**
   * Fetch all academic & career programs
   * @param {Object} filter - Optional filtering criteria (category, search, badge, includeDrafts)
   */
  static async getPrograms(filter = {}) {
    let result = [];
    let isApiSuccess = false;
    try {
      const res = await fetch(`/api/courses?v=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          result = json.data;
          isApiSuccess = true;
        }
      }
    } catch (e) {
      console.warn('MySQL API unreachable, falling back to static data');
    }

    if (!isApiSuccess) {
      result = [...programs];
    }

    // Filter by status: Public website should only display 'Published' or 'Active' courses
    if (!filter.includeDrafts) {
      result = result.filter(p => !p.status || p.status === 'Published' || p.status === 'Active');
    }

    if (filter.category && filter.category !== 'All') {
      result = result.filter(p => p.category === filter.category || p.categorySlug === filter.category);
    }

    if (filter.search && filter.search.trim()) {
      const q = filter.search.toLowerCase().trim();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.shortTitle && p.shortTitle.toLowerCase().includes(q)) ||
        (p.shortDesc && p.shortDesc.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    return result;
  }

  /**
   * Fetch program by ID
   */
  static async getProgramById(id) {
    const all = await DataService.getPrograms({ includeDrafts: true });
    const found = all.find(p => p.id == id || p.id === id);
    return found || null;
  }

  /**
   * Fetch all detailed courses by merging live MySQL /api/courses rows
   * with the rich prospectus content in /data/courses.json.
   * Ensures every course always has complete curriculum, tools, projects,
   * career outcomes, add-ons, FAQs, eligibility, and working images.
   */
  static async getAllDetailedCourses(filter = {}) {
    const [apiRes, jsonRes] = await Promise.allSettled([
      fetch(`/api/courses?v=${Date.now()}`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)),
      fetch(`/data/courses.json?v=${Date.now()}`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)),
    ]);

    const dbRows =
      apiRes.status === 'fulfilled' && apiRes.value?.success && Array.isArray(apiRes.value.data)
        ? apiRes.value.data
        : [];
    const jsonCourses =
      jsonRes.status === 'fulfilled' && Array.isArray(jsonRes.value)
        ? jsonRes.value
        : [];

    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'course';

    const findJsonMatch = (row) => {
      const rTitle = norm(row.title);
      const rId = String(row.id || '').toLowerCase().trim();
      return (
        jsonCourses.find(c => String(c.id || '').toLowerCase() === rId) ||
        jsonCourses.find(c => norm(c.title) === rTitle) ||
        jsonCourses.find(c => {
          const jt = norm(c.title);
          const js = norm(c.shortTitle);
          return (
            (jt && rTitle && (jt.includes(rTitle) || rTitle.includes(jt))) ||
            (js && js.length >= 6 && rTitle.includes(js))
          );
        }) ||
        null
      );
    };

    const synthesizeFromDb = (row) => {
      const topicItems = String(row.topics || '')
        .split(/[,;\n]+/)
        .map(t => t.trim())
        .filter(Boolean);

      const chunkSize = 4;
      const synthCurriculum = [];
      if (topicItems.length > 0) {
        for (let i = 0; i < topicItems.length; i += chunkSize) {
          const slice = topicItems.slice(i, i + chunkSize);
          synthCurriculum.push({
            module: `Module ${Math.floor(i / chunkSize) + 1}`,
            title: slice[0] || `Core Topic Group ${Math.floor(i / chunkSize) + 1}`,
            topics: slice,
          });
        }
      }

      return {
        id: slugify(row.title),
        shortTitle: row.title,
        categorySlug: slugify(row.category || 'general'),
        heroSubtitle: row.description || 'Master practical, industry-ready skills with 1:1 dedicated lab training.',
        shortDesc: row.description || 'Comprehensive hands-on program designed with industry mentors at WeLearn Academy.',
        image: row.image_url || '/images/hero_banner2.png',
        whyThisCourse: [
          {
            title: '1:1 Dedicated PC Lab',
            desc: 'Learn through 100% hands-on practice on your own workstation guided step-by-step by experienced faculty.',
            icon: 'laptop',
          },
          {
            title: 'Industry-Aligned Syllabus',
            desc: 'Curriculum structured around the exact workflows, software, and practical skills employers hire for today.',
            icon: 'award',
          },
          {
            title: 'Real-World Projects',
            desc: 'Build practical portfolio assignments that demonstrate your capabilities in interviews and client pitches.',
            icon: 'briefcase',
          },
          {
            title: 'Career & Placement Support',
            desc: 'Includes resume building, mock interviews, communicative English, and placement assistance.',
            icon: 'user-check',
          },
        ],
        curriculum: synthCurriculum,
        tools: topicItems.slice(0, 12),
        projects: [
          {
            title: `${row.category || 'Industry'} Capstone Project`,
            desc: `Complete an end-to-end practical assignment applying the core tools and workflows covered in ${row.title}.`,
          },
        ],
        careerOutcomes: [
          `${row.category || 'IT'} Associate`,
          'Junior Specialist',
          'Executive Trainee',
          'Freelance Consultant',
        ],
        addOns: [
          'Corporate Grooming & Personality Development',
          'Communicative English Training',
          'Digital Study Materials & Notes',
          '1:1 Lab Workstation Facility',
          'ISO 9001:2015 & E-MAX Recognized Certificate',
        ],
        details: {
          duration: row.duration || 'Flexible',
          mode: row.mode || 'Classroom Training + 1:1 Lab Hands-on',
          certification: 'ISO 9001:2015 & E-MAX INDIA Certified Certificate',
          eligibility: '10th / 12th / Graduates / Working Professionals',
          batchSchedule: 'Morning, Afternoon, Evening & Weekend Batches Available',
          labWorkstations: '1:1 Dedicated PC for every session',
        },
        faqs: [
          {
            question: `Do I need prior experience to join ${row.title}?`,
            answer: 'No prior background is required for our foundational modules. Faculty guide you step-by-step from basics to practical mastery.',
          },
          {
            question: 'What certificate will I receive after completion?',
            answer: 'You will receive an ISO 9001:2015 & E-MAX INDIA affiliated certificate (Branch Code: EMAX/EK91131), verifiable online nationwide.',
          },
          {
            question: 'Are flexible batch timings and installments available?',
            answer: 'Yes! Morning, afternoon, evening, and weekend batches are available along with easy monthly fee installments.',
          },
        ],
      };
    };

    const mergeCourse = (json, db) => {
      const base = json || (db ? synthesizeFromDb(db) : null);
      if (!base) return null;
      const canonicalSlug = json?.id || slugify(db?.title || base.title);
      const dbTopicsArr = db?.topics
        ? String(db.topics).split(/[,;\n]+/).map(t => t.trim()).filter(Boolean)
        : [];
      const mergedTools =
        Array.isArray(base.tools) && base.tools.length > 0
          ? base.tools
          : dbTopicsArr.slice(0, 14);
      const aliases = Array.from(
        new Set(
          [canonicalSlug, json?.id, db?.id != null ? String(db.id) : null]
            .filter(Boolean)
            .map(s => String(s).toLowerCase().trim())
        )
      );

      return {
        ...base,
        id: canonicalSlug,
        slug: canonicalSlug,
        dbId: db?.id ?? null,
        aliases,
        number: json?.number || '',
        title: db?.title || base.title,
        shortTitle: json?.shortTitle || db?.title || base.title,
        category: db?.category || base.category,
        categorySlug: json?.categorySlug || slugify(db?.category || base.category),
        duration: db?.duration || base.duration || base.details?.duration || 'Flexible',
        mode: db?.mode || base.details?.mode || 'Hybrid (Classroom + 1:1 Lab)',
        price: db?.price ?? base.price ?? null,
        badge: db?.badge || base.badge || 'JOB READY',
        badge_color: db?.badge_color || base.badge_color || 'orange',
        salary_range: db?.salary_range || base.salary_range || '₹3.5 - 8 LPA',
        rating: db?.rating != null ? Number(db.rating) : (base.rating ?? 4.8),
        enrolled_count: db?.enrolled_count != null ? Number(db.enrolled_count) : (base.enrolled_count ?? 180),
        status: db?.status || base.status || 'Published',
        image: db?.image_url || json?.image || base.image || '/images/hero_banner2.png',
        image_url: db?.image_url || json?.image || base.image || '/images/hero_banner2.png',
        shortDesc: json?.shortDesc || db?.description || base.shortDesc || '',
        heroSubtitle: json?.heroSubtitle || db?.description || base.heroSubtitle || '',
        description: db?.description || json?.shortDesc || base.heroSubtitle || '',
        topics: db?.topics || (mergedTools.join(', ')),
        tools: mergedTools,
        details: {
          duration: db?.duration || base.details?.duration || base.duration || 'Flexible',
          mode: db?.mode || base.details?.mode || 'Classroom Training + 1:1 Lab Hands-on',
          certification: base.details?.certification || 'ISO 9001:2015 & E-MAX INDIA Certified Certificate',
          eligibility: base.details?.eligibility || '10th / 12th / Graduates / Beginners',
          batchSchedule: base.details?.batchSchedule || 'Morning, Afternoon, Evening & Weekend Batches',
          labWorkstations: base.details?.labWorkstations || '1:1 Dedicated PC for every session',
        },
      };
    };

    let result = [];
    if (dbRows.length > 0) {
      const usedJsonIds = new Set();
      // Preserve live DB courses (enriched with rich JSON prospectus data)
      for (const row of dbRows) {
        const match = findJsonMatch(row);
        if (match?.id) usedJsonIds.add(match.id);
        const merged = mergeCourse(match, row);
        if (merged) result.push(merged);
      }
      // Sort nicely by JSON prospectus order first, then newer admin-added courses
      result.sort((a, b) => {
        const na = parseInt(a.number, 10) || 999;
        const nb = parseInt(b.number, 10) || 999;
        return na - nb;
      });
    } else if (jsonCourses.length > 0) {
      result = jsonCourses.map(c => mergeCourse(c, null)).filter(Boolean);
    } else {
      result = programs.map(c => mergeCourse(null, c)).filter(Boolean);
    }

    if (!filter.includeDrafts) {
      result = result.filter(c => !c.status || c.status === 'Published' || c.status === 'Active');
    }

    return result;
  }

  /**
   * Fetch a single detailed course by slug, numeric DB ID, or alias.
   * Returns null when an explicit ID does not exist (never loads the wrong course).
   */
  static async getDetailedCourseById(id) {
    if (!id) return null;
    const all = await DataService.getAllDetailedCourses({ includeDrafts: true });
    const cleanId = String(id).toLowerCase().trim();
    return (
      all.find(c => c.id && String(c.id).toLowerCase() === cleanId) ||
      all.find(c => Array.isArray(c.aliases) && c.aliases.includes(cleanId)) ||
      all.find(c => c.dbId != null && String(c.dbId) === cleanId) ||
      null
    );
  }

  /**
   * Fetch program categories
   */
  static async getProgramCategories() {
    return Promise.resolve([...programCategories]);
  }

  /**
   * Fetch SmartIzen Program data
   */
  static async getSmartizenData() {
    return Promise.resolve({ ...smartizenData });
  }

  /**
   * Fetch AI platforms and pillars
   */
  static async getAIData() {
    return Promise.resolve({
      platforms: [...aiPlatforms],
      pillars: [...aiPillars]
    });
  }

  /**
   * Fetch Corporate Leadership frameworks & skills
   */
  static async getCorporateData() {
    return Promise.resolve({
      frameworks: [...corporateFrameworks],
      skills: [...corporateSkills]
    });
  }

  /**
   * Fetch Bootcamps
   */
  static async getBootcamps() {
    try {
      const res = await fetch(`/api/bootcamps?v=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          return json.data;
        }
      }
    } catch (e) {
      // fallback
    }
    return [...bootcamps];
  }

  /**
   * Fetch 8-Step Career Roadmap
   */
  static async getRoadmap() {
    return Promise.resolve([...roadmapSteps]);
  }

  /**
   * Fetch WE ASSIST guarantee model features
   */
  static async getAssistFeatures() {
    return Promise.resolve([...assistFeatures]);
  }

  /**
   * Fetch Student Testimonials
   */
  static async getTestimonials() {
    return Promise.resolve([...testimonials]);
  }

  /**
   * Fetch Gallery items
   */
  static async getGallery(category = 'All') {
    if (category && category !== 'All') {
      return Promise.resolve(galleryItems.filter(g => g.category === category));
    }
    return Promise.resolve([...galleryItems]);
  }

  /**
   * Fetch Gallery categories
   */
  static async getGalleryCategories() {
    return Promise.resolve([...galleryCategories]);
  }

  /**
   * Fetch Blogs
   */
  static async getBlogs(category = 'All') {
    if (category && category !== 'All') {
      return Promise.resolve(blogs.filter(b => b.category === category));
    }
    return Promise.resolve([...blogs]);
  }

  /**
   * Fetch Blog by ID
   */
  static async getBlogById(id) {
    const found = blogs.find(b => b.id === id);
    return Promise.resolve(found || null);
  }

  /**
   * Fetch Events
   */
  static async getEvents() {
    return Promise.resolve([...events]);
  }

  /**
   * Fetch FAQs
   */
  static async getFaqs() {
    return Promise.resolve([...faqs]);
  }

  /**
   * Fetch Live Activity events
   */
  static async getLiveActivities() {
    return Promise.resolve([...liveActivities]);
  }

  /**
   * Submit Online Admission Application
   */
  static async submitAdmission(formData) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    if (!res.ok || !json.success) {
      throw new Error(json.error || `Unable to submit admission (${res.status}).`);
    }
    return {
      success: true,
      registrationId: json.registrationId || `WL-${100000 + (json.insertedId || 0)}`,
      timestamp: new Date().toISOString(),
      data: formData
    };
  }

  /**
   * Submit Free Demo Class Request
   */
  static async submitDemoRequest(formData) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        status: 'Demo Request'
      })
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    if (!res.ok || !json.success) {
      throw new Error(json.error || `Unable to book demo request (${res.status}).`);
    }
    return {
      success: true,
      slotId: json.registrationId || `DEMO-${1000 + (json.insertedId || 0)}`,
      timestamp: new Date().toISOString(),
      data: formData
    };
  }

  /**
   * Submit General Contact / Counseling Form
   */
  static async submitContactInquiry(formData) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        course_enrolled: formData.course_enrolled || formData.courseTitle || formData.programInterest || 'Career Counseling',
        status: 'Inquiry'
      })
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    if (!res.ok || !json.success) {
      throw new Error(json.error || `Unable to submit inquiry (${res.status}).`);
    }
    return {
      success: true,
      inquiryId: json.registrationId || `INQ-${10000 + (json.insertedId || 0)}`,
      timestamp: new Date().toISOString(),
      data: formData
    };
  }

  /**
   * Authenticate Admin User via real backend API
   */
  static async authenticateAdmin(username, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    if (!res.ok || !json.success) {
      return {
        success: false,
        error: json.error || 'Invalid username or password.'
      };
    }
    return {
      success: true,
      user: json.user,
      role: json.user?.role
    };
  }

  /**
   * Register for Academic Event / Hackathon (persists to students table)
   */
  static async registerEvent(eventId, formData) {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        course_enrolled: eventId || 'Tech Event Registration',
        status: 'Event Registration'
      })
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    if (!res.ok || !json.success) {
      throw new Error(json.error || `Unable to reserve seat (${res.status}).`);
    }
    return {
      success: true,
      ticketCode: json.registrationId || `TICKET-${1000 + (json.insertedId || 0)}`,
      eventId,
      data: formData
    };
  }
}

export default DataService;
