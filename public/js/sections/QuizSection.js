/**
 * AI-Powered Career Recommendation Quiz Controller
 */
import { Toast } from '../components/Toast.js';
import { fireConfetti } from '../utils/confetti.js';

export class QuizSection {
  static init() {
    let selectedAge = null;
    let selectedGoal = null;

    const ageButtons = document.querySelectorAll('.quiz-age-btn');
    const goalStep = document.getElementById('quiz-step-2');

    ageButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        ageButtons.forEach(b => b.classList.remove('ring-4', 'ring-orange-400', 'bg-orange-600', 'text-white'));
        btn.classList.add('ring-4', 'ring-orange-400', 'bg-orange-600', 'text-white');
        selectedAge = btn.getAttribute('data-age');

        if (goalStep) {
          goalStep.classList.remove('hidden');
          goalStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    const goalButtons = document.querySelectorAll('.quiz-goal-btn');
    goalButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        goalButtons.forEach(b => b.classList.remove('ring-4', 'ring-orange-400', 'bg-orange-600', 'text-white'));
        btn.classList.add('ring-4', 'ring-orange-400', 'bg-orange-600', 'text-white');
        selectedGoal = btn.getAttribute('data-goal');

        QuizSection.renderResult(selectedAge, selectedGoal);
      });
    });
  }

  static renderResult(age, goal) {
    const resultStep = document.getElementById('quiz-step-3');
    const card = document.getElementById('quiz-recommendation-card');
    if (!resultStep || !card) return;

    let rec = {
      title: "Diploma in Data Analysis Development",
      desc: "Perfect fit for college students & freshers looking to break into high-paying tech roles with SQL, Python, and Power BI.",
      badge: "100% Recommended For You",
      duration: "12 Months Comprehensive",
      courseId: "data-analysis-development"
    };

    if (age === '10-14') {
      rec = {
        title: "SmartIzen Explorer - Level I & II",
        desc: "Specially tailored for kids aged 10-14 with MS Paint, Tux Paint, Logo programming, K-Turtle, and creative AI foundations.",
        badge: "School Students Choice",
        duration: "12 Months (Weekly Sessions)",
        courseId: "smartizen-explorer"
      };
    } else if (goal === 'automation' || goal === 'freelance') {
      rec = {
        title: "AI Career Growth & Business Automation",
        desc: "Fast-track your productivity with n8n workflows, prompt engineering, Claude, ChatGPT, and autonomous agents.",
        badge: "Highest Demand in 2026",
        duration: "6 Months Intensive",
        courseId: "ai-career-growth"
      };
    } else if (goal === 'business' || goal === 'accounting') {
      rec = {
        title: "Diploma in Web Design & Financial Accounting",
        desc: "Master Tally Prime, GST, TDS, and corporate financial accounting along with modern web basics.",
        badge: "Job Ready Accounting Track",
        duration: "12 Months",
        courseId: "web-design-financial-accounting"
      };
    }

    card.innerHTML = `
      <div class="bg-gradient-to-br from-slate-900 via-[#0a1435] to-blue-950 text-white p-6 sm:p-8 rounded-3xl border border-amber-400/40 shadow-2xl tab-content-enter">
        <div class="flex items-center gap-2 mb-3">
          <span class="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm animate-pulse">${rec.badge}</span>
          <span class="text-amber-400 text-xs font-semibold">⏳ ${rec.duration}</span>
        </div>
        <h3 class="text-2xl sm:text-3xl font-extrabold text-white mb-2">${rec.title}</h3>
        <p class="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">${rec.desc}</p>
        
        <div class="flex flex-wrap items-center gap-3">
          <button onclick="window.openCourseModal('${rec.courseId}')" class="px-5 py-2.5 bg-white text-blue-950 hover:bg-slate-100 rounded-full font-bold text-sm transition hover:scale-105">
            View Syllabus & Details
          </button>
          <button onclick="window.openApplyModal('${rec.title}')" class="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-full font-bold text-sm shadow-glow transition hover:scale-105">
            Enroll with Scholarship ➔
          </button>
        </div>
      </div>
    `;

    resultStep.classList.remove('hidden');
    resultStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    fireConfetti();
    Toast.show("Personalized Match Found!", `We matched you with ${rec.title}`, "🎯");
  }
}

export default QuizSection;
