/**
 * WeLearn Academy - WebMCP In-Browser Agent Tool Registration
 * Safely registers tools with navigator.modelContext when supported by the browser/agent.
 */
(function () {
  if (window.__wlWebMcpRegistered) return;

  function registerTools() {
    if (window.__wlWebMcpRegistered) return;
    if (typeof navigator === 'undefined') return;
    const mc = navigator.modelContext;
    if (!mc || typeof mc.registerTool !== 'function') return;

    const tools = [
      {
        name: 'search_courses',
        description: 'Search WeLearn Academy diplomas, certificates, and bootcamps by keyword or category.',
        inputSchema: {
          type: 'object',
          properties: {
            search: { type: 'string', description: 'Optional keyword to match course title, description, or topics.' },
            category: { type: 'string', description: 'Optional category filter (e.g. Data & Analytics, Web Development).' },
          },
        },
        async execute(args = {}) {
          const params = new URLSearchParams();
          if (args.search) params.set('search', String(args.search));
          if (args.category) params.set('category', String(args.category));
          const qs = params.toString();
          const res = await fetch(`/api/courses${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
          return await res.json();
        },
      },
      {
        name: 'list_bootcamps',
        description: 'List active intensive weekend bootcamps offered by WeLearn Academy.',
        inputSchema: {
          type: 'object',
          properties: {},
        },
        async execute() {
          const res = await fetch('/api/bootcamps', { cache: 'no-store' });
          return await res.json();
        },
      },
      {
        name: 'get_academy_info',
        description: 'Get verified WeLearn Academy contact details, address, mission, vision, affiliation code, and stats.',
        inputSchema: {
          type: 'object',
          properties: {},
        },
        async execute() {
          const res = await fetch('/api/about', { cache: 'no-store' });
          const json = await res.json();
          return {
            institution: 'WeLearn Academy',
            affiliation: 'E-MAX INDIA (EMAX/EK91131)',
            certification: 'ISO 9001:2015 Certified Quality Standard',
            address: 'Top Floor, Mitra Market, Amtala, Bishnupur, South 24 Parganas, West Bengal 743503, India',
            phone: '+91 6291124527',
            whatsapp: '+91 8100492454',
            email: 'welearnacademyofficial@gmail.com',
            about: json?.data || null,
          };
        },
      },
      {
        name: 'submit_inquiry',
        description: 'Submit a student admission or counseling inquiry to WeLearn Academy.',
        inputSchema: {
          type: 'object',
          properties: {
            fullName: { type: 'string', description: 'Student full name.' },
            email: { type: 'string', description: 'Student email address.' },
            phone: { type: 'string', description: 'Student phone or WhatsApp number.' },
            courseTitle: { type: 'string', description: 'Program or course of interest.' },
          },
          required: ['fullName', 'email', 'phone'],
        },
        async execute(args = {}) {
          const res = await fetch('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullName: args.fullName,
              email: args.email,
              phone: args.phone,
              courseTitle: args.courseTitle || 'Career Counseling',
              status: 'Inquiry',
            }),
          });
          return await res.json();
        },
      },
    ];

    for (const tool of tools) {
      try {
        mc.registerTool(tool);
      } catch {
        // Ignore duplicate registration errors
      }
    }
    window.__wlWebMcpRegistered = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerTools, { once: true });
  } else {
    registerTools();
  }
})();
