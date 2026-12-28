/**
 * WeLearn Academy - Site Configuration Data
 * Ready for future database/backend integration
 */
export const siteConfig = {
  name: "WeLearn Academy",
  tagline: "Learn Today, Lead Tomorrow",
  symbol: "/images/We_learn_symbol.png",
  logoWhite: "/images/logo_white.png",
  logoDefault: "/images/logo.png",
  announcement: {
    badge: "Awarded Best Academy of the Year 2025",
    text: "E-MAX INDIA (Branch Code: EMAX/EK91131) - Best Institute 2025 in South 24 Parganas, West Bengal",
    highlight: "EMAX/EK91131"
  },
  contact: {
    phone: "+91 6291124527",
    phoneDisplay: "+91 6291124527",
    whatsapp: "918100492454",
    whatsappDisplay: "+91 8100492454",
    email: "welearnacademyofficial@gmail.com",
    address: "Top Floor, Mitra Market, Amtala, Bishnupur, West Bengal 743503",
    landmark: "Above Mitra Market, Amtala Bus Stand",
    branchCode: "EMAX/EK91131",
    isoStandard: "ISO 9001:2015 Certified Quality Standard",
    copyrightYear: 2026
  },
  social: {
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    facebook: "https://facebook.com",
    whatsappChat: "https://wa.me/918100492454"
  },
  navLinks: [
    { label: "Home", href: "/" },
    {
      label: "Courses",
      href: "/#programs",
      isDropdown: true,
      children: [
        { title: "Professional Diplomas", subtitle: "Data Analytics, Web Dev, E-Commerce", href: "/#programs" },
        { title: "SmartIzen Program (Kids 10-14)", subtitle: "Coding, AI Basics & Life Skills", href: "/#smartizen" },
        { title: "AI & Business Automation", subtitle: "n8n, Prompts, Autonomous Agents", href: "/#ai-automation" },
        { title: "Cybersecurity & AI Bootcamps", subtitle: "4-Week Weekend Intensive", href: "/#bootcamps" },
        { title: "Corporate Grooming & Leadership", subtitle: "Public Speaking, Negotiation, Ikigai", href: "/#corporate" }
      ]
    },
    { label: "Placements", href: "/#placement" },
    { label: "Success Stories", href: "/#testimonials" },
    { label: "Blog", href: "/#blogs" },
    { label: "About Us", href: "/#about" },
    { label: "Contact", href: "/contact.html" }
  ]
};

export default siteConfig;
