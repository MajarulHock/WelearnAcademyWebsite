/**
 * Academic Event & Hackathon Reservation Modal Component
 */
import { DataService } from '../../services/dataService.js?v=20261229c';
import { Toast } from '../Toast.js';
import { fireConfetti } from '../../utils/confetti.js';

export class EventModal {
  static init() {
    window.openEventModal = function (eventName = 'WeLearn Tech Event') {
      const modal = document.getElementById('event-modal');
      const title = document.getElementById('event-modal-title');
      if (title) title.textContent = eventName;
      modal?.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeEventModal = function () {
      document.getElementById('event-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };

    const form = document.getElementById('event-reg-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const eventName = document.getElementById('event-modal-title')?.textContent || 'event';
      const formData = new FormData(form);
      const dataObj = Object.fromEntries(formData.entries());

      try {
        const result = await DataService.registerEvent(eventName, dataObj);
        window.closeEventModal();
        Toast.show(
          "Seat Reserved Successfully!",
          `Your E-Pass Code: ${result.ticketCode}. See you at the auditorium!`,
          "🎟️"
        );
        fireConfetti();
        form.reset();
      } catch (err) {
        Toast.show("Registration Failed", err?.message || "Please contact event organizers directly.", "⚠️", 5500);
      }
    });
  }
}

export default EventModal;
