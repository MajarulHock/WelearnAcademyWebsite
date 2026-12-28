/**
 * SmartIzen (Kids & Teens 10-14 Yrs) Section Controller
 */
export class SmartizenSection {
  static init() {
    const tabs = document.querySelectorAll('.smartizen-tab');
    const level1 = document.getElementById('smartizen-content-1');
    const level2 = document.getElementById('smartizen-content-2');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('bg-orange-600', 'text-white', 'shadow-md'));
        tabs.forEach(t => t.classList.add('bg-white', 'text-slate-700'));

        tab.classList.remove('bg-white', 'text-slate-700');
        tab.classList.add('bg-orange-600', 'text-white', 'shadow-md');

        const level = tab.getAttribute('data-level');
        if (level === '1') {
          level1?.classList.remove('hidden');
          level2?.classList.add('hidden');
        } else {
          level1?.classList.add('hidden');
          level2?.classList.remove('hidden');
        }
      });
    });
  }
}

export default SmartizenSection;
