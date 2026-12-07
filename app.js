const WHATSAPP_PHONE = "79841231268";

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'tokenplanDentalBookings';
    const statuses = ['Новая', 'Подтверждена', 'Завершена', 'Отменена'];
    const servicePrices = {
        'Терапия и гигиена': 4500,
        'Ортодонтия и брекеты': 38000,
        'Эстетика и отбеливание': 14000
    };
    const defaultBookings = [
        { id: 'demo-1', name: 'Ирина Алексеева', phone: '+7 914 000-11-22', service: 'Терапия и гигиена', doctor: 'Дмитрий Соколов', date: '2026-07-15', time: '10:00', status: 'Подтверждена', demo: true },
        { id: 'demo-2', name: 'Алексей Ким', phone: '+7 914 000-33-44', service: 'Ортодонтия и брекеты', doctor: 'Елена Морозова', date: '2026-07-16', time: '13:00', status: 'Новая', demo: true },
        { id: 'demo-3', name: 'Мария Соколова', phone: '+7 914 000-55-66', service: 'Эстетика и отбеливание', doctor: 'Артём Лебедев', date: '2026-07-17', time: '15:00', status: 'Завершена', demo: true },
        { id: 'demo-4', name: 'Дмитрий Орлов', phone: '+7 914 000-77-88', service: 'Терапия и гигиена', doctor: 'Дмитрий Соколов', date: '2026-07-18', time: '11:30', status: 'Отменена', demo: true }
    ];
    const getBookings = () => {
        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(stored) ? stored : [...defaultBookings];
        } catch (error) {
            return [...defaultBookings];
        }
    };
    const saveBookings = (bookings) => localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    let bookings = getBookings();
    if (!localStorage.getItem(STORAGE_KEY)) saveBookings(bookings);

    const byId = (id) => document.getElementById(id);
    const formatDate = (date) => date ? new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU') : 'Дата не выбрана';
    const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
    const normalizeWhatsAppPhone = (phone = '') => {
        const digits = String(phone).replace(/\D/g, '');
        return digits.startsWith('8') ? `7${digits.slice(1)}` : digits.startsWith('7') ? digits : `7${digits}`;
    };
    const openWhatsApp = (text, phone = WHATSAPP_PHONE) => window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');

    if (window.lucide) lucide.createIcons();

    document.querySelectorAll('.blur-text').forEach((element) => {
        const words = element.textContent.trim().split(/\s+/);
        element.textContent = '';
        words.forEach((word, index) => {
            const span = document.createElement('span');
            span.className = 'blur-word';
            span.textContent = word;
            span.style.transitionDelay = `${index * 100}ms`;
            element.append(span, document.createTextNode(' '));
        });
    });
    const blurObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.querySelectorAll('.blur-word').forEach((word) => word.classList.add('is-visible'));
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.2 });
    document.querySelectorAll('.blur-text').forEach((element) => blurObserver.observe(element));

    const slider = byId('compareSlider');
    const beforeLayer = byId('compareBeforeLayer');
    const compareHandle = byId('compareHandle');
    if (slider && beforeLayer && compareHandle) {
        const updateComparison = () => {
            const value = Number(slider.value);
            beforeLayer.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
            compareHandle.style.left = `${value}%`;
        };
        slider.addEventListener('input', updateComparison);
        updateComparison();
    }

    const updateBadge = () => {
        const badge = byId('adminBadge');
        if (!badge) return;
        const count = bookings.filter((booking) => booking.status === 'Новая').length;
        badge.textContent = count;
        badge.classList.toggle('hidden', count === 0);
    };
    const usedTimes = (date, doctor = '') => bookings.filter((booking) => booking.date === date && (!doctor || booking.doctor === doctor) && booking.status !== 'Отменена').map((booking) => booking.time);

    const refreshTimeSlots = () => {
        const date = byId('bookingDate')?.value;
        const doctor = document.querySelector('#bookingForm select[name="doctor"]')?.value;
        const selectedTime = byId('selectedTime');
        document.querySelectorAll('.time-slot').forEach((slot) => {
            const disabled = !date || usedTimes(date, doctor).includes(slot.dataset.time);
            slot.disabled = disabled;
            slot.classList.toggle('opacity-30', disabled);
            slot.classList.toggle('cursor-not-allowed', disabled);
            if (disabled && selectedTime?.value === slot.dataset.time) selectedTime.value = '';
        });
    };
    document.querySelectorAll('.time-slot').forEach((slot) => {
        slot.addEventListener('click', () => {
            if (slot.disabled) return;
            document.querySelectorAll('.time-slot').forEach((item) => item.classList.remove('bg-white', 'text-black'));
            slot.classList.add('bg-white', 'text-black');
            byId('selectedTime').value = slot.dataset.time;
        });
    });
    byId('bookingDate')?.addEventListener('change', refreshTimeSlots);
    document.querySelector('#bookingForm select[name="doctor"]')?.addEventListener('change', refreshTimeSlots);
    refreshTimeSlots();

    const quickModal = byId('quickModal');
    const openQuickModal = () => quickModal?.classList.replace('hidden', 'flex');
    const closeQuickModal = () => quickModal?.classList.replace('flex', 'hidden');
    byId('openQuickModalBtn')?.addEventListener('click', openQuickModal);
    byId('heroQuickBookingBtn')?.addEventListener('click', openQuickModal);
    document.querySelector('.close-modal')?.addEventListener('click', closeQuickModal);
    quickModal?.addEventListener('click', (event) => { if (event.target === quickModal) closeQuickModal(); });

    const setBookingField = (field, value) => {
        const input = document.querySelector(`#bookingForm [name="${field}"]`);
        if (!input || !value) return;
        const option = [...input.options].find((item) => item.textContent.trim() === value || item.value === value);
        if (option) input.value = option.value;
        input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    document.querySelectorAll('[data-service]').forEach((button) => button.addEventListener('click', () => {
        setBookingField('service', button.dataset.service);
        document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth' });
    }));
    document.querySelectorAll('#doctors a[href="#booking"]').forEach((button) => button.addEventListener('click', () => {
        const name = button.closest('article')?.querySelector('h3')?.textContent.trim();
        setBookingField('doctor', name);
    }));

    byId('testPushBtn')?.addEventListener('click', async () => {
        if (!('Notification' in window)) return alert('Браузер не поддерживает push-уведомления.');
        const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
        if (permission === 'granted') new Notification('Напоминание о записи', { body: 'Ваша запись подтверждена.' });
    });
    byId('downloadIcsBtn')?.addEventListener('click', () => {
        const booking = getReminderBooking();
        if (!booking) return;
        const start = `${booking.date.replaceAll('-', '')}T${booking.time.replace(':', '')}00`;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'SUMMARY:Приём в стоматологии', `DTSTART:${start}`, `DESCRIPTION:${booking.service}`, 'DURATION:PT1H', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        link.download = 'stomatology-appointment.ics';
        link.click();
        URL.revokeObjectURL(link.href);
    });
    byId('whatsappTicketBtn')?.addEventListener('click', () => {
        const booking = getReminderBooking();
        if (booking) openWhatsApp(`Моя запись в стоматологию: ${booking.service}, ${formatDate(booking.date)} в ${booking.time}.`);
    });

    const collectFormBooking = (form) => {
        const data = new FormData(form);
        return {
            id: `booking-${Date.now()}`,
            name: data.get('name')?.toString().trim() || 'Без имени',
            phone: data.get('phone')?.toString().trim() || '',
            service: data.get('service')?.toString() || 'Консультация',
            doctor: data.get('doctor')?.toString() || 'Любой врач',
            date: data.get('date')?.toString() || new Date().toISOString().slice(0, 10),
            time: data.get('time')?.toString() || 'По согласованию',
            status: 'Новая',
            createdAt: new Date().toISOString()
        };
    };
    const submitBooking = (form) => {
        const booking = collectFormBooking(form);
        bookings = [booking, ...bookings];
        saveBookings(bookings);
        updateBadge();
        showReminder(booking);
        refreshTimeSlots();
        renderAdmin();
        if (form.id === 'quickBookingForm') closeQuickModal();
        form.reset();
        byId('selectedTime').value = '';
        alert('Спасибо! Мы свяжемся с вами для подтверждения записи.');
    };
    document.querySelectorAll('#bookingForm, #quickBookingForm').forEach((form) => form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (form.reportValidity()) submitBooking(form);
    }));

    const showReminder = (booking) => {
        const banner = byId('patientReminderBanner');
        if (!banner) return;
        banner.hidden = false;
        banner.classList.remove('hidden');
        banner.dataset.bookingId = booking.id;
        const description = byId('reminderText');
        if (description) description.textContent = `${booking.service}, ${formatDate(booking.date)} в ${booking.time}.`;
    };
    const getReminderBooking = () => {
        const banner = byId('patientReminderBanner');
        return bookings.find((booking) => booking.id === banner?.dataset.bookingId) || bookings.at(-1);
    };

    const renderAdmin = () => {
        const stats = byId('adminStats');
        const list = byId('adminBookings');
        if (!stats || !list) return;
        const revenue = bookings.filter((booking) => booking.status !== 'Отменена').reduce((sum, booking) => sum + (servicePrices[booking.service] || 0), 0);
        const activeReminders = bookings.filter((booking) => booking.status === 'Подтверждена').length;
        stats.innerHTML = [
            ['Всего записей', bookings.length],
            ['Новых', bookings.filter((booking) => booking.status === 'Новая').length],
            ['Активных напоминаний', activeReminders],
            ['Выручка в ₽', revenue.toLocaleString('ru-RU')]
        ].map(([label, value]) => `<div class="liquid-glass rounded-2xl p-5"><p class="text-sm text-white/55">${label}</p><p class="mt-3 text-3xl font-medium">${value}</p></div>`).join('');
        list.innerHTML = bookings.length ? bookings.map((booking) => `<article class="liquid-glass rounded-2xl p-5" data-booking-id="${escapeHtml(booking.id)}"><div class="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div><p class="font-medium">${escapeHtml(booking.name)} <span class="text-sm text-white/45">${escapeHtml(booking.phone)}</span></p><p class="mt-1 text-sm text-white/60">${escapeHtml(booking.service)} · ${escapeHtml(booking.doctor)} · ${formatDate(booking.date)} в ${escapeHtml(booking.time)}</p></div><div class="flex flex-wrap gap-2"><select class="booking-status rounded-lg border border-white/20 bg-black px-3 py-2 text-sm text-white" data-id="${escapeHtml(booking.id)}">${statuses.map((status) => `<option ${status === booking.status ? 'selected' : ''}>${status}</option>`).join('')}</select><button type="button" class="remind-booking rounded-lg border border-white/20 px-3 py-2 text-sm" data-id="${escapeHtml(booking.id)}">Напомнить в WhatsApp</button><button type="button" class="delete-booking rounded-lg border border-red-300/30 px-3 py-2 text-sm text-red-200" data-id="${escapeHtml(booking.id)}">Удалить</button></div></div></article>`).join('') : '<p class="text-white/50">Заявок пока нет.</p>';
        list.querySelectorAll('.booking-status').forEach((select) => select.addEventListener('change', () => {
            const booking = bookings.find((item) => item.id === select.dataset.id);
            if (booking) { booking.status = select.value; saveBookings(bookings); updateBadge(); renderAdmin(); refreshTimeSlots(); }
        }));
        list.querySelectorAll('.remind-booking').forEach((button) => button.addEventListener('click', () => {
            const booking = bookings.find((item) => item.id === button.dataset.id);
            if (booking) openWhatsApp(`Напоминание о записи в стоматологию: ${formatDate(booking.date)} в ${booking.time}, услуга — ${booking.service}.`, normalizeWhatsAppPhone(booking.phone));
        }));
        list.querySelectorAll('.delete-booking').forEach((button) => button.addEventListener('click', () => {
            bookings = bookings.filter((item) => item.id !== button.dataset.id);
            saveBookings(bookings); updateBadge(); renderAdmin(); refreshTimeSlots();
        }));
    };
    renderAdmin();
    updateBadge();

    const chatWindow = byId('chatWindow');
    const chatMessage = byId('chatMessages');
    const chatInput = chatWindow?.querySelector('input');
    let chatSelection = { service: 'Терапия и гигиена', doctor: 'Анна Петрова' };
    const answerChat = (question) => {
        const lower = question.toLowerCase();
        if (lower.includes('цен') || lower.includes('осмотр')) return 'Первичный осмотр и снимок — 0 ₽. Чистка стоит 4 500 ₽, лечение кариеса — 5 500 ₽.';
        if (lower.includes('услуг')) return 'Мы помогаем с терапией и гигиеной, ортодонтией и брекетами, эстетикой и отбеливанием.';
        if (lower.includes('врач')) return 'Вы можете выбрать терапевта Анну Петрову, ортодонта Михаила Иванова или эстетиста Елену Сидорову.';
        if (lower.includes('дат') || lower.includes('врем')) return 'Свободное время можно посмотреть в форме онлайн-записи после выбора даты и врача.';
        return 'Подскажу подробнее. Выберите быстрый вопрос или напишите, какая услуга вас интересует.';
    };
    const askChat = (question) => {
        if (chatMessage) chatMessage.textContent = answerChat(question);
        if (question.toLowerCase().includes('ортодонт')) chatSelection = { service: 'Ортодонтия и брекеты', doctor: 'Михаил Иванов' };
        if (question.toLowerCase().includes('отбел')) chatSelection = { service: 'Эстетика и отбеливание', doctor: 'Елена Сидорова' };
    };
    byId('chatToggleBtn')?.addEventListener('click', () => chatWindow?.classList.toggle('hidden'));
    byId('closeChatBtn')?.addEventListener('click', () => chatWindow?.classList.add('hidden'));
    document.querySelectorAll('.chat-question').forEach((button) => button.addEventListener('click', () => askChat(button.dataset.question)));
    chatWindow?.querySelector('button[aria-label="Отправить"]')?.addEventListener('click', () => { if (chatInput?.value.trim()) { askChat(chatInput.value.trim()); chatInput.value = ''; } });
    byId('transferToBookingBtn')?.addEventListener('click', () => {
        setBookingField('service', chatSelection.service); setBookingField('doctor', chatSelection.doctor); chatWindow?.classList.add('hidden'); byId('bookingForm')?.scrollIntoView({ behavior: 'smooth' });
    });

    const adminView = byId('adminView');
    const privacyView = byId('privacyView');
    document.querySelector('[aria-label="Админ-панель"]')?.addEventListener('click', () => { renderAdmin(); adminView?.classList.remove('hidden'); });
    document.querySelector('.close-admin')?.addEventListener('click', () => adminView?.classList.add('hidden'));
    document.querySelectorAll('.open-privacy').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); privacyView?.classList.remove('hidden'); }));
    document.querySelector('.close-privacy')?.addEventListener('click', () => privacyView?.classList.add('hidden'));
});

