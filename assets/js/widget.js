(() => {
  'use strict';

  const DEVICES = {
    laptop: { label: 'Ноутбук', coef: 1.0, bookingRadio: 'laptop' },
    pc: { label: 'Стаціонарний ПК', coef: 0.9, bookingRadio: 'pc' },
    gpu: { label: 'Відеокарта', coef: 1.2, bookingRadio: 'other' },
    monitor: { label: 'Монітор', coef: 0.85, bookingRadio: 'monitor' }
  };

  const RAM_LIMITS = {
    pc: 128,
    laptop: 64
  };

  const UPGRADE_PRICES = {
    ramPerGb: 110,
    ssd: { none: 0, 512: 1900, 1000: 3200, 2000: 5800 },
    cpuWork: 900,
    cooling: 750,
    migration: 500
  };

  const APPLY_TEXT_DEFAULT = 'Перенести розрахунок у заявку';
  const APPLY_TEXT_DIAGNOSTIC = 'Записатись на безкоштовну діагностику';

  function formatUAH(amount) {
    if (!Number.isFinite(amount) || amount < 0) return '—';
    return `${Math.round(amount).toLocaleString('uk-UA')} грн`;
  }

  function initWidget() {
    const root = document.getElementById('repairCalculator');
    if (!root) return;

    let currentMode = 'repair';
    let lastSummary = null;

    // Кнопки режимів та панелі
    const modeBtns = document.querySelectorAll('.calc-mode-btn');
    const panelRepair = document.getElementById('panel-repair');
    const panelUpgrade = document.getElementById('panel-upgrade');

    // Елементи режиму «Ремонт»
    const repairDevice = document.getElementById('repair-device');
    const repairWorks = document.querySelectorAll('.repair-work');
    const repairOs = document.getElementById('repair-os');
    const repairOsCard = document.getElementById('repair-os-card');
    const repairOsNote = document.getElementById('repair-os-note');
    const repairUrgent = document.getElementById('repair-urgent');
    const repairDelivery = document.getElementById('repair-delivery');

    // Елементи режиму «Апгрейд»
    const upgradeDevice = document.getElementById('upgrade-device');
    const ramHint = document.getElementById('upgrade-ram-hint');
    const ramRange = document.getElementById('upgrade-ram-range');
    const ramInput = document.getElementById('upgrade-ram-input');
    const ramError = document.getElementById('upgrade-ram-error');
    const upgradeSsd = document.getElementById('upgrade-ssd');
    const upgradeCpu = document.getElementById('upgrade-cpu');
    const upgradeCpuCard = document.getElementById('upgrade-cpu-card');
    const upgradeCpuNote = document.getElementById('upgrade-cpu-note');
    const upgradeCooling = document.getElementById('upgrade-cooling');
    const upgradeMigration = document.getElementById('upgrade-migration');
    const upgradeMigrationCard = document.getElementById('upgrade-migration-card');
    const upgradeMigrationNote = document.getElementById('upgrade-migration-note');

    // Елементи кошторису
    const modeBadge = document.getElementById('calc-mode-badge');
    const summaryDevice = document.getElementById('calc-summary-device');
    const baseSumEl = document.getElementById('calc-base-sum');
    const extrasSumEl = document.getElementById('calc-extras-sum');
    const etaEl = document.getElementById('calc-eta');
    const totalPriceEl = document.getElementById('calc-total-price');
    const globalNoticeEl = document.getElementById('calc-global-notice');
    const globalErrorEl = document.getElementById('calc-global-error');
    const applyBtn = document.getElementById('calc-apply-btn');
    const applyBtnText = document.getElementById('calc-apply-text');
    const resetBtn = document.getElementById('calc-reset-btn');

    const requiredElements = [
      panelRepair, panelUpgrade, repairDevice, repairOs, repairOsCard, repairOsNote,
      repairUrgent, repairDelivery, upgradeDevice, ramHint, ramRange, ramInput,
      ramError, upgradeSsd, upgradeCpu, upgradeCpuCard, upgradeCpuNote,
      upgradeCooling, upgradeMigration, upgradeMigrationCard, upgradeMigrationNote,
      modeBadge, summaryDevice, baseSumEl, extrasSumEl, etaEl, totalPriceEl,
      globalNoticeEl, globalErrorEl, applyBtn, applyBtnText, resetBtn
    ];

    if (requiredElements.some((el) => !el)) {
      console.warn('[Chip & Byte Widget] Ініціалізацію зупинено: відсутні необхідні DOM-елементи.');
      return;
    }

    function getCurrentRamMax() {
      return RAM_LIMITS[upgradeDevice.value] ?? 128;
    }

    function setRamError(msg) {
      if (msg) {
        ramInput.classList.add('is-invalid');
        ramInput.setAttribute('aria-invalid', 'true');
        ramError.textContent = msg;
        ramError.hidden = false;
      } else {
        ramInput.classList.remove('is-invalid');
        ramInput.setAttribute('aria-invalid', 'false');
        ramError.textContent = '';
        ramError.hidden = true;
      }
    }

    function setSummaryInvalid(message = '') {
      lastSummary = null;
      baseSumEl.textContent = '—';
      extrasSumEl.textContent = '—';
      etaEl.textContent = '—';
      totalPriceEl.textContent = 'Перевірте дані';
      globalNoticeEl.hidden = true;
      globalErrorEl.textContent = message;
      globalErrorEl.hidden = !message;
      applyBtnText.textContent = APPLY_TEXT_DEFAULT;
      applyBtn.disabled = true;
    }

    function syncOsAvailability() {
      const isNoOsDevice = repairDevice.value === 'gpu' || repairDevice.value === 'monitor';
      repairOs.disabled = isNoOsDevice;
      repairOsCard.classList.toggle('is-disabled', isNoOsDevice);

      if (isNoOsDevice) {
        repairOs.checked = false;
        repairOsNote.textContent = 'Недоступно для відеокарт та моніторів';
      } else {
        repairOsNote.textContent = 'від 600 грн • 1 день';
      }
    }

    function syncRamLimit(clampCurrentValue = false) {
      const maxRam = getCurrentRamMax();
      ramRange.max = String(maxRam);
      ramInput.max = String(maxRam);
      ramHint.textContent = `від 0 до ${maxRam} ГБ (крок 4 ГБ, ${UPGRADE_PRICES.ramPerGb} грн / ГБ)`;

      if (clampCurrentValue && ramInput.value.trim() !== '') {
        const currentVal = Number(ramInput.value);
        if (Number.isFinite(currentVal) && currentVal > maxRam) {
          ramInput.value = String(maxRam);
          ramRange.value = String(maxRam);
        }
      }
    }

    function syncCpuAvailability() {
      const isLaptop = upgradeDevice.value === 'laptop';
      upgradeCpu.disabled = isLaptop;
      upgradeCpuCard.classList.toggle('is-disabled', isLaptop);
      if (isLaptop) {
        upgradeCpu.checked = false;
        upgradeCpuNote.textContent = 'Недоступно для ноутбуків (процесор розпаяний на платі)';
      } else {
        upgradeCpuNote.textContent = '+900 грн (робота без вартості процесора)';
      }
    }

    function syncMigrationAvailability() {
      const hasNewSsd = upgradeSsd.value !== 'none';
      upgradeMigration.disabled = !hasNewSsd;
      upgradeMigrationCard.classList.toggle('is-disabled', !hasNewSsd);

      if (!hasNewSsd) {
        upgradeMigration.checked = false;
        upgradeMigrationNote.textContent = 'Доступно лише при виборі нового SSD';
      } else {
        upgradeMigrationNote.textContent = '+500 грн';
      }
    }

    function calculateRepair() {
      syncOsAvailability();
      const device = DEVICES[repairDevice.value] || DEVICES.laptop;
      modeBadge.textContent = 'Ремонт';
      summaryDevice.textContent = device.label;

      const selectedWorks = [];
      let baseSum = 0;

      repairWorks.forEach((cb) => {
        if (cb.checked && !cb.disabled) {
          const price = Number(cb.dataset.price) || 0;
          baseSum += Math.round(price * device.coef);
          selectedWorks.push(cb.dataset.label);
        }
      });

      if (selectedWorks.length === 0) {
        baseSumEl.textContent = '0 грн';
        extrasSumEl.textContent = '0 грн';
        etaEl.textContent = 'Після огляду';
        totalPriceEl.textContent = 'Після діагностики';
        globalErrorEl.hidden = true;
        globalNoticeEl.textContent = 'Послуги не обрано — ви можете записатись на безкоштовну діагностику, щоб майстер визначив причину.';
        globalNoticeEl.hidden = false;
        applyBtnText.textContent = APPLY_TEXT_DIAGNOSTIC;
        applyBtn.disabled = false;
        lastSummary = {
          device,
          text: `Запит на безкоштовну діагностику: ${device.label} (конкретні роботи не обрано).`
        };
        return;
      }

      globalErrorEl.hidden = true;
      globalNoticeEl.hidden = true;
      applyBtnText.textContent = APPLY_TEXT_DEFAULT;

      const urgentFee = repairUrgent.checked ? Math.round(baseSum * 0.3) : 0;
      const deliveryFee = repairDelivery.checked ? 250 : 0;
      const extras = urgentFee + deliveryFee;
      const total = baseSum + extras;

      const hasComplex = Array.from(repairWorks).some(
        (cb) => cb.checked && (cb.value === 'bga' || cb.value === 'power')
      );
      const eta = repairUrgent.checked ? 'до 24 год' : hasComplex ? '2–4 дні' : '1 день';

      baseSumEl.textContent = formatUAH(baseSum);
      extrasSumEl.textContent = formatUAH(extras);
      etaEl.textContent = eta;
      totalPriceEl.textContent = formatUAH(total);
      applyBtn.disabled = false;

      const opts = [];
      if (repairUrgent.checked) opts.push('терміново до 24 год');
      if (repairDelivery.checked) opts.push('доставка');
      const optsText = opts.length ? ` | Опції: ${opts.join(', ')}` : '';

      lastSummary = {
        device,
        text: `Ремонт (${device.label}): ${selectedWorks.join(', ')}${optsText}. Орієнтовно: ${formatUAH(total)}.`
      };
    }

    function calculateUpgrade() {
      syncRamLimit(false);
      syncCpuAvailability();
      syncMigrationAvailability();

      const device = DEVICES[upgradeDevice.value] || DEVICES.pc;
      const maxRam = getCurrentRamMax();

      modeBadge.textContent = 'Апгрейд';
      summaryDevice.textContent = device.label;
      globalNoticeEl.hidden = true;
      applyBtnText.textContent = APPLY_TEXT_DEFAULT;

      const rawRam = String(ramInput.value ?? '').trim();
      const ramGb = Number(rawRam);

      if (rawRam === '' || Number.isNaN(ramGb) || !Number.isFinite(ramGb)) {
        setRamError(`Введіть обсяг ОЗП числом (від 0 до ${maxRam} ГБ).`);
        setSummaryInvalid();
        return;
      }
      if (ramGb < 0 || ramGb > maxRam) {
        setRamError(`Допустимий обсяг ОЗП для цього пристрою: від 0 до ${maxRam} ГБ.`);
        setSummaryInvalid();
        return;
      }
      if (!Number.isInteger(ramGb)) {
        setRamError('Вкажіть ціле число гігабайтів.');
        setSummaryInvalid();
        return;
      }
      if (ramGb % 4 !== 0) {
        setRamError('Обсяг ОЗП має бути кратним 4 ГБ (наприклад: 4, 8, 16, 32, 64).');
        setSummaryInvalid();
        return;
      }

      setRamError('');
      globalErrorEl.hidden = true;

      const ramCost = ramGb * UPGRADE_PRICES.ramPerGb;
      const ssdKey = upgradeSsd.value;
      const ssdCost = Object.prototype.hasOwnProperty.call(UPGRADE_PRICES.ssd, ssdKey)
        ? UPGRADE_PRICES.ssd[ssdKey]
        : 0;
      const baseSum = ramCost + ssdCost;

      const extras =
        (upgradeCpu.checked ? UPGRADE_PRICES.cpuWork : 0) +
        (upgradeCooling.checked ? UPGRADE_PRICES.cooling : 0) +
        (upgradeMigration.checked ? UPGRADE_PRICES.migration : 0);

      const total = baseSum + extras;

      if (total === 0) {
        setSummaryInvalid('Оберіть хоча б один компонент або послугу для апгрейду.');
        return;
      }

      baseSumEl.textContent = formatUAH(baseSum);
      extrasSumEl.textContent = formatUAH(extras);
      etaEl.textContent = upgradeCpu.checked ? '1–2 дні' : '1 день';
      totalPriceEl.textContent = formatUAH(total);
      applyBtn.disabled = false;

      const parts = [];
      if (ramGb > 0) parts.push(`+${ramGb} ГБ ОЗП`);
      if (ssdKey !== 'none') parts.push(`SSD ${ssdKey === '512' ? '512 ГБ' : `${Number(ssdKey) / 1000} ТБ`}`);
      if (upgradeCpu.checked) parts.push('заміна процесора + BIOS');
      if (upgradeCooling.checked) parts.push('апгрейд охолодження');
      if (upgradeMigration.checked) parts.push('перенесення ОС');

      lastSummary = {
        device,
        text: `Апгрейд (${device.label}): ${parts.join(', ')}. Орієнтовно: ${formatUAH(total)}.`
      };
    }

    function recalculate() {
      if (currentMode === 'repair') {
        calculateRepair();
      } else {
        calculateUpgrade();
      }
    }

    function switchMode(mode) {
      currentMode = mode;
      modeBtns.forEach((btn) => {
        const isActive = btn.dataset.mode === mode;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
      panelRepair.hidden = mode !== 'repair';
      panelUpgrade.hidden = mode !== 'upgrade';
      recalculate();
    }

    // Події перемикання режимів
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    // Події «Ремонт»
    repairDevice.addEventListener('change', recalculate);
    repairWorks.forEach((cb) => cb.addEventListener('change', recalculate));
    repairUrgent.addEventListener('change', recalculate);
    repairDelivery.addEventListener('change', recalculate);

    // Події «Апгрейд»
    upgradeDevice.addEventListener('change', () => {
      syncRamLimit(true);
      recalculate();
    });

    ramRange.addEventListener('input', () => {
      ramInput.value = ramRange.value;
      recalculate();
    });

    ramInput.addEventListener('input', () => {
      const raw = ramInput.value.trim();
      const maxRam = getCurrentRamMax();
      if (raw !== '') {
        const val = Number(raw);
        if (Number.isFinite(val) && val >= 0 && val <= maxRam) {
          ramRange.value = String(val);
        }
      }
      recalculate();
    });

    upgradeSsd.addEventListener('change', recalculate);
    upgradeCpu.addEventListener('change', recalculate);
    upgradeCooling.addEventListener('change', recalculate);
    upgradeMigration.addEventListener('change', recalculate);

    // Перенесення у форму #booking
    applyBtn.addEventListener('click', () => {
      if (!lastSummary) return;

      const radio = document.querySelector(
        `input[name="deviceType"][value="${lastSummary.device.bookingRadio}"]`
      );
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const msgField = document.getElementById('message');
      if (msgField) {
        msgField.value = lastSummary.text;
        msgField.dispatchEvent(new Event('input', { bubbles: true }));
        msgField.dispatchEvent(new Event('blur', { bubbles: true }));
      }

      const booking = document.getElementById('booking');
      if (booking) {
        booking.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Скидання поточного режиму
    resetBtn.addEventListener('click', () => {
      if (currentMode === 'repair') {
        repairDevice.selectedIndex = 0;
        repairWorks.forEach((cb, i) => { cb.checked = i === 0; });
        repairUrgent.checked = false;
        repairDelivery.checked = false;
      } else {
        upgradeDevice.selectedIndex = 0;
        syncRamLimit(true);
        ramInput.value = '16';
        ramRange.value = '16';
        upgradeSsd.selectedIndex = 0;
        upgradeCpu.checked = false;
        upgradeCooling.checked = false;
        upgradeMigration.checked = false;
      }
      recalculate();
    });

    recalculate();
  }

  document.addEventListener('DOMContentLoaded', initWidget);
})();