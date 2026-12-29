/**
 * Contact Page & Admissions Helpdesk Controller
 */
import { DataService } from '../services/dataService.js?v=20261229c';
import { Toast } from '../components/Toast.js';
import { fireConfetti } from '../utils/confetti.js';

export class ContactPageSection {
  static init() {
    // 1. Handle Contact Page Admissions Form
    const form = document.getElementById('admissions-contact-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const dataObj = Object.fromEntries(formData.entries());
      const studentName = dataObj.fullName || 'Student';

      try {
        const response = await DataService.submitContactInquiry(dataObj);
        Toast.show(
          "Application Inquiry Received!",
          `Thank you, ${studentName}! Our academic counselor will call you within 2 hours. Reference: ${response.inquiryId}`,
          "✅"
        );
        fireConfetti();
        form.reset();
      } catch (err) {
        Toast.show("Inquiry Error", err?.message || "Please call our hotline at +91 6291124527.", "⚠️", 5500);
      }
    });

    // 2. FAQ Accordion Interaction
    const faqButtons = document.querySelectorAll('.faq-accordion-btn');
    faqButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const content = btn.nextElementSibling;
        const icon = btn.querySelector('.faq-icon');
        const isOpen = !content.classList.contains('hidden');

        // Close all other FAQs
        document.querySelectorAll('.faq-accordion-content').forEach(c => c.classList.add('hidden'));
        document.querySelectorAll('.faq-icon').forEach(i => i.style.transform = 'rotate(0deg)');

        if (!isOpen) {
          content.classList.remove('hidden');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    });
  }
}

export default ContactPageSection;
