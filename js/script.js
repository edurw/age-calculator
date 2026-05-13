const { DateTime } = luxon;

const dateInput       = document.getElementById('date-input');
const calendarTrigger = document.getElementById('calendar-trigger');
const calculateBtn    = document.getElementById('calculate');
const errorMsg        = document.getElementById('error-msg');
const resultBox       = document.getElementById('result-box');
const resYears        = document.getElementById('res-years');
const resMonths       = document.getElementById('res-months');
const resDays         = document.getElementById('res-days');
const resNextBirthday = document.getElementById('res-next-birthday');

// ─── 1. Máscara de digitação (DD/MM/YYYY) ────────────────────────────────────
dateInput.addEventListener('input', (e) => {
    let digits = e.target.value.replace(/\D/g, '');
    let formatted = '';

    if (digits.length > 0) formatted = digits.substring(0, 2);
    if (digits.length > 2) formatted += '/' + digits.substring(2, 4);
    if (digits.length > 4) formatted += '/' + digits.substring(4, 8);

    e.target.value = formatted;
    clearError();
});

// ─── 2. Flatpickr ─────────────────────────────────────────────────────────────
const fp = flatpickr(dateInput, {
    dateFormat: 'd/m/Y',
    allowInput: true,
    clickOpens: false,
    disableMobile: true,
    locale: {
        firstDayOfWeek: 1,
        weekdays: {
            shorthand: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
            longhand: ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'],
        },
        months: {
            shorthand: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
            longhand: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
        },
    },
    onReady(_dates, _str, instance) {
        calendarTrigger.addEventListener('click', () => instance.open());
    },
    onChange(_dates, dateStr) {
        dateInput.value = dateStr;
        clearError();
    },
});

// ─── 3. Validação ─────────────────────────────────────────────────────────────
function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add('visible');
    dateInput.classList.add('input-error');
    calculateBtn.classList.add('with-error');
}

function clearError() {
    errorMsg.textContent = '';
    errorMsg.classList.remove('visible');
    dateInput.classList.remove('input-error');
    calculateBtn.classList.remove('with-error');
}

function parseDate(value) {
    const parts = value.split('/');
    if (parts.length !== 3) return null;

    const [day, month, year] = parts.map(Number);
    if (!day || !month || !year) return null;

    const dt = DateTime.fromObject({ day, month, year });
    return dt.isValid ? dt : null;
}

// ─── 4. Cálculo de idade com Luxon ────────────────────────────────────────────
function calcAge(birthDate) {
    const now = DateTime.now().startOf('day');

    // diff() do Luxon já cuida de anos bissextos (29/02, meses com dias diferentes, etc.)
    const diff = now.diff(birthDate.startOf('day'), ['years', 'months', 'days']).toObject();

    return {
        years:  Math.floor(diff.years),
        months: Math.floor(diff.months),
        days:   Math.floor(diff.days),
    };
}

function daysUntilNextBirthday(birthDate) {
    const now  = DateTime.now().startOf('day');
    let next   = DateTime.fromObject({
        year: now.year,
        month: birthDate.month,
        day: birthDate.day,
    });

    if (next < now) next = next.plus({ years: 1 });

    const diff = next.diff(now, 'days').days;
    return Math.round(diff);
}

// ─── 5. Animação dos números ──────────────────────────────────────────────────
function animateValue(el, target, duration = 600) {
    const start     = performance.now();
    const startVal  = 0;

    function update(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const ease     = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(startVal + (target - startVal) * ease);
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ─── 6. Handler do botão ─────────────────────────────────────────────────────
calculateBtn.addEventListener('click', () => {
    const raw = dateInput.value.trim();
    const birthDate = parseDate(raw);

    if (!raw) {
        showError('Por favor, insira uma data de nascimento.');
        resultBox.classList.add('hidden');
        return;
    }

    if (birthDate && birthDate.startOf('day') > DateTime.now().startOf('day')) {
        showError('A data de aniversário não pode ser no futuro.');
        resultBox.classList.add('hidden');
        return;
    }

    if (!birthDate) {
        showError('Esta data não é válida. Por favor verifique o dia e o mês.');
        resultBox.classList.add('hidden');
        return;
    }


    clearError();

    const { years, months, days } = calcAge(birthDate);
    const daysLeft = daysUntilNextBirthday(birthDate);

    resultBox.classList.remove('hidden');

    animateValue(resYears,  years,  700);
    animateValue(resMonths, months, 700);
    animateValue(resDays,   days,   700);

    if (daysLeft === 0) {
        resNextBirthday.textContent = '🎉 Feliz Aniversário!';
    } else if (daysLeft === 1) {
        resNextBirthday.textContent = '🎂 Seu aniversário é amanhã!';
    } else {
        resNextBirthday.textContent = `🎂 Próximo aniversário em ${daysLeft} dias`;
    }
});

// Também permite pressionar Enter
dateInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') calculateBtn.click();
});