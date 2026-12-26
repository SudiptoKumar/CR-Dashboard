import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';

import { buildAnnouncement } from './announcement';
import { ClassroomSelector } from './classroom';
import { ALL_SUBJECTS, ALL_TEACHERS, ROUTINE, SHORT_NAMES } from './data';
import { byId, escapeHtml } from './dom';
import { copyTextNative, initNative, shareToWhatsApp } from './native';
import { haptic } from './haptics';
import {
  closePopover,
  createPopoverTriggerHtml,
  initPopoverEngine,
  isPopoverOpen,
  setupPopoverTrigger,
  type PopoverTrigger,
} from './popover';
import {
  correctToUniversityTime,
  dayNameOf,
  formatCustomTime,
  formatDateDDMMYYYY,
  formatDateLong,
  minsToStr,
  parseLocalDate,
  parseMinutes,
  time12To24,
  toDateInputValue,
} from './time';
import { TimePicker } from './time-picker';
import type { AnnouncementEntry, DayName, ManualClass, Mode, PopoverOption } from './types';

let currentMode: Mode = 'routine';
const manualDataStore: Record<string, ManualClass[]> = {};
const classroom = new ClassroomSelector();

const dateInput = byId<HTMLInputElement>('datePicker');
const dateTextDisplay = byId<HTMLElement>('dateTextDisplay');
const container = byId<HTMLElement>('class-container');
const generateBtn = byId<HTMLButtonElement>('generateBtn');
const copyBtn = byId<HTMLButtonElement>('copyBtn');
const whatsappBtn = byId<HTMLButtonElement>('whatsappBtn');
const actionBtns = byId<HTMLElement>('actionBtns');
const outputArea = byId<HTMLTextAreaElement>('outputArea');
const previewBox = byId<HTMLElement>('previewBox');
const dayLabelEl = byId<HTMLElement>('dayLabel');
const prevDayBtn = byId<HTMLButtonElement>('prevDay');
const nextDayBtn = byId<HTMLButtonElement>('nextDay');
const modeSwitchEl = byId<HTMLElement>('modeSwitch');
const btnModeRoutine = byId<HTMLButtonElement>('btnModeRoutine');
const btnModeManual = byId<HTMLButtonElement>('btnModeManual');

const timePicker = new TimePicker((trigger, time24Str) => {
  const cardEl = trigger.closest('.class-card');
  if (cardEl && currentMode === 'manual') {
    const cardIdx = parseInt(cardEl.id.replace('card-', ''), 10);
    const dateKey = dateInput.value;
    const dayName = dayNameOf(parseLocalDate(dateKey));
    const items = getOrInitManualState(dateKey, dayName);
    const item = items[cardIdx];
    if (item) {
      if (trigger.classList.contains('manual-time-trigger')) item.time = time24Str;
      else if (trigger.classList.contains('online-time-trigger')) item.onlineTime = time24Str;
    }
  }
  updateTimes();
});

function openTimePicker(trigger: HTMLButtonElement): void {
  closePopover();
  timePicker.open(trigger);
}

function shiftDate(deltaDays: number): void {
  const current = parseLocalDate(dateInput.value);
  current.setDate(current.getDate() + deltaDays);
  dateInput.value = toDateInputValue(current);
  renderCards();
}

function flapLabel(el: HTMLElement): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  el.classList.remove('flap');
  void el.offsetWidth;
  el.classList.add('flap');
}

function switchMode(newMode: Mode): void {
  if (currentMode === newMode) return;
  closePopover();
  currentMode = newMode;
  modeSwitchEl.setAttribute('data-mode', newMode);
  const routineActive = newMode === 'routine';
  btnModeRoutine.classList.toggle('active', routineActive);
  btnModeRoutine.setAttribute('aria-selected', String(routineActive));
  btnModeManual.classList.toggle('active', !routineActive);
  btnModeManual.setAttribute('aria-selected', String(!routineActive));
  container.classList.add('mode-transition');
  setTimeout(() => {
    renderCards();
    container.classList.remove('mode-transition');
  }, 150);
}

function getOrInitManualState(dateKey: string, dayName: DayName): ManualClass[] {
  const existing = manualDataStore[dateKey];
  if (existing) return existing;
  const initial: ManualClass[] = (ROUTINE[dayName] ?? []).map((item) => ({
    time: correctToUniversityTime(time12To24(item.time)),
    subject: item.subject,
    teacher: item.teachers[0] ?? ALL_TEACHERS[0] ?? '',
    is2Hr: false,
    isOnline: false,
    onlineTime: '20:00',
  }));
  manualDataStore[dateKey] = initial;
  return initial;
}

function newManualClass(): ManualClass {
  return {
    time: '09:00',
    subject: ALL_SUBJECTS[0] ?? 'Custom Subject',
    teacher: ALL_TEACHERS[0] ?? '',
    is2Hr: false,
    isOnline: false,
    onlineTime: '20:00',
  };
}

function hidePreview(): void {
  previewBox.classList.remove('show');
  actionBtns.classList.remove('show');
  previewBox.style.display = 'none';
  actionBtns.style.display = 'none';
}

function renderCards(): void {
  closePopover();
  hidePreview();
  const dateVal = parseLocalDate(dateInput.value);
  const dayName = dayNameOf(dateVal);
  dateTextDisplay.textContent = formatDateDDMMYYYY(dateVal);
  dayLabelEl.textContent = `${dayName.toUpperCase()} · ${formatDateLong(dateVal).toUpperCase()}`;
  if (currentMode === 'routine') renderRoutineCards(dayName);
  else renderManualCards(dateInput.value, dayName);
}

function togglesHtml(i: number, is2Hr: boolean, isOnline: boolean): string {
  return `
    <div class="fc-toggles">
      <label class="toggle-pill">
        <input type="checkbox" class="chk-2hr" id="chk-2hr-${i}" ${is2Hr ? 'checked' : ''}>
        <span class="toggle-track"><span class="toggle-thumb"></span></span>
        <span class="toggle-caption">2H</span>
      </label>
      <label class="toggle-pill">
        <input type="checkbox" class="chk-online" id="chk-online-${i}" ${isOnline ? 'checked' : ''}>
        <span class="toggle-track"><span class="toggle-thumb"></span></span>
        <span class="toggle-caption">Online</span>
      </label>
    </div>`;
}

function renderRoutineCards(dayName: DayName): void {
  const classes = ROUTINE[dayName] ?? [];
  if (classes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-mark">– · –</div>
        <p class="empty-title">No classes scheduled</p>
        <p class="empty-sub">${escapeHtml(dayName)} is free.</p>
      </div>`;
    return;
  }
  container.innerHTML = '';

  classes.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'class-card';
    card.id = `card-${i}`;
    card.dataset['origTime'] = item.time;
    card.style.setProperty('--i', String(i));

    const teacherOpts: PopoverOption[] = item.teachers.map((t) => ({ value: t, label: t }));
    teacherOpts.push({ value: 'CANCELLED', label: 'Cancel this class' });
    const defaultTeacher = item.teachers[0] ?? ALL_TEACHERS[0] ?? '';

    card.innerHTML = `
      <div class="fc-row-top">
        <div class="fc-time-wrap">
          <span class="flip-time" id="lbl-${i}">${escapeHtml(item.time)}</span>
          <button type="button" class="online-time-trigger" id="time-${i}" data-time="20:00">08:00 PM</button>
        </div>
        <div class="fc-status" id="status-${i}">ON TIME</div>
      </div>
      <p class="subject fc-subject">${escapeHtml(item.subject)}</p>
      <div class="fc-controls">
        <div class="select-wrap">${createPopoverTriggerHtml('sel-' + i, defaultTeacher, defaultTeacher)}</div>
        ${togglesHtml(i, false, false)}
      </div>`;
    container.appendChild(card);

    setupPopoverTrigger(card.querySelector<PopoverTrigger>(`#sel-${i}`), teacherOpts, false, (val) => { haptic(val === 'CANCELLED' ? 'cancelClass' : 'select'); updateTimes(); });
    const timeBtn = card.querySelector<HTMLButtonElement>(`#time-${i}`);
    timeBtn?.addEventListener('click', () => openTimePicker(timeBtn));
    card.querySelector(`#chk-2hr-${i}`)?.addEventListener('change', () => { haptic('toggle'); updateTimes(); });
    card.querySelector(`#chk-online-${i}`)?.addEventListener('change', () => { haptic('toggle'); updateTimes(); });
  });

  updateTimes();
}

function renderManualCards(dateKey: string, dayName: DayName): void {
  const items = getOrInitManualState(dateKey, dayName);
  container.innerHTML = '';

  if (items.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'empty-state';
    emptyBox.innerHTML = `
      <div class="empty-mark">– · –</div>
      <p class="empty-title">No manual classes</p>
      <p class="empty-sub">Click below to add a class for ${escapeHtml(dayName)}.</p>
      <button type="button" class="btn-add-manual" id="addManualBtn">+ Add Class</button>`;
    container.appendChild(emptyBox);
    emptyBox.querySelector('#addManualBtn')?.addEventListener('click', () => {
      haptic('add');
      items.push(newManualClass());
      renderCards();
    });
    return;
  }

  items.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'class-card';
    card.id = `card-${i}`;
    card.style.setProperty('--i', String(i));

    const subjectOpts: PopoverOption[] = ALL_SUBJECTS.map((s) => ({ value: s, label: s }));
    const teacherOpts: PopoverOption[] = ALL_TEACHERS.map((t) => ({ value: t, label: t }));
    teacherOpts.push({ value: 'CANCELLED', label: 'Cancel this class' });
    const teacherLabel = item.teacher === 'CANCELLED' ? 'Cancel this class' : item.teacher;

    card.innerHTML = `
      <div class="fc-row-top">
        <div class="fc-time-wrap">
          <button type="button" class="manual-time-trigger" id="mtime-${i}" data-time="${escapeHtml(item.time)}">${escapeHtml(formatCustomTime(item.time))}</button>
          <button type="button" class="online-time-trigger" id="time-${i}" data-time="${escapeHtml(item.onlineTime || '20:00')}">${escapeHtml(formatCustomTime(item.onlineTime || '20:00'))}</button>
        </div>
        <div class="fc-status" id="status-${i}">ON TIME</div>
      </div>
      <div class="manual-subject-wrap">
        ${createPopoverTriggerHtml('msub-' + i, item.subject, item.subject)}
      </div>
      <div class="fc-controls">
        <div class="select-wrap">${createPopoverTriggerHtml('sel-' + i, item.teacher, teacherLabel)}</div>
        ${togglesHtml(i, item.is2Hr, item.isOnline)}
      </div>
      <div class="card-action-bar">
        <button type="button" class="btn-remove-card" id="rem-${i}">Remove</button>
      </div>`;
    container.appendChild(card);

    const mtimeBtn = card.querySelector<HTMLButtonElement>(`#mtime-${i}`);
    const onlineTimeBtn = card.querySelector<HTMLButtonElement>(`#time-${i}`);
    const chk2hrEl = card.querySelector<HTMLInputElement>(`#chk-2hr-${i}`);
    const chkOnlineEl = card.querySelector<HTMLInputElement>(`#chk-online-${i}`);

    mtimeBtn?.addEventListener('click', () => openTimePicker(mtimeBtn));
    onlineTimeBtn?.addEventListener('click', () => openTimePicker(onlineTimeBtn));
    setupPopoverTrigger(card.querySelector<PopoverTrigger>(`#msub-${i}`), subjectOpts, true, (val) => { haptic('select'); item.subject = val; hidePreview(); });
    setupPopoverTrigger(card.querySelector<PopoverTrigger>(`#sel-${i}`), teacherOpts, false, (val) => { haptic(val === 'CANCELLED' ? 'cancelClass' : 'select'); item.teacher = val; updateTimes(); });

    chk2hrEl?.addEventListener('change', () => { haptic('toggle'); item.is2Hr = chk2hrEl.checked; updateTimes(); });
    chkOnlineEl?.addEventListener('change', () => { haptic('toggle');
      item.isOnline = chkOnlineEl.checked;
      if (!item.isOnline && mtimeBtn) {
        item.time = correctToUniversityTime(item.time);
        mtimeBtn.dataset['time'] = item.time;
        mtimeBtn.textContent = formatCustomTime(item.time);
      }
      updateTimes();
    });
    card.querySelector(`#rem-${i}`)?.addEventListener('click', () => {
      haptic('remove');
      items.splice(i, 1);
      renderCards();
    });
  });

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn-add-manual';
  addBtn.textContent = '+ Add Class';
  addBtn.addEventListener('click', () => {
    haptic('add');
    items.push(newManualClass());
    renderCards();
  });
  container.appendChild(addBtn);
  updateTimes();
}

function updateTimes(): void {
  hidePreview();
  const cards = document.querySelectorAll<HTMLElement>('.class-card');
  let lastEndMins = 0;

  cards.forEach((card, i) => {
    const isOnline = document.getElementById(`chk-online-${i}`) as HTMLInputElement | null;
    const is2HrEl = document.getElementById(`chk-2hr-${i}`) as HTMLInputElement | null;
    const teacherSelect = document.getElementById(`sel-${i}`) as PopoverTrigger | null;
    if (!teacherSelect) return;
    const online = isOnline?.checked ?? false;
    const is2Hr = is2HrEl?.checked ?? false;
    const teacher = teacherSelect.value;
    const label = document.getElementById(`lbl-${i}`);
    const mtimeBtn = document.getElementById(`mtime-${i}`);
    const timeBtn = document.getElementById(`time-${i}`);
    const status = document.getElementById(`status-${i}`);
    const isCancelled = teacher === 'CANCELLED';

    card.classList.toggle('is-cancelled', isCancelled);

    if (online) {
      card.classList.add('online-mode');
      if (label) label.style.display = 'none';
      if (mtimeBtn) mtimeBtn.style.display = 'none';
      if (timeBtn) timeBtn.style.display = 'inline-flex';
      if (status) {
        status.textContent = isCancelled ? 'CANCELLED' : 'ONLINE';
        status.className = 'fc-status ' + (isCancelled ? 'st-cancel' : 'st-online');
      }
      return;
    }

    card.classList.remove('online-mode');
    if (timeBtn) timeBtn.style.display = 'none';
    if (label) label.style.display = 'inline-flex';
    if (mtimeBtn) mtimeBtn.style.display = 'inline-flex';

    if (currentMode === 'routine') {
      const origMins = parseMinutes(card.dataset['origTime']);
      const startMins = Math.max(origMins, lastEndMins);
      const newText = minsToStr(startMins);
      if (label && label.innerText !== newText) {
        if (label.innerText !== '') flapLabel(label);
        label.innerText = newText;
      }
      if (isCancelled) {
        if (status) { status.textContent = 'CANCELLED'; status.className = 'fc-status st-cancel'; }
        return;
      }
      if (status) {
        status.textContent = is2Hr ? 'EXTENDED' : 'ON TIME';
        status.className = 'fc-status ' + (is2Hr ? 'st-extend' : '');
      }
      const defaultDuration = origMins >= 12 * 60 ? 40 : 60;
      lastEndMins = startMins + (is2Hr ? 120 : defaultDuration);
    } else if (status) {
      status.textContent = isCancelled ? 'CANCELLED' : is2Hr ? 'EXTENDED' : 'ON TIME';
      status.className = 'fc-status ' + (isCancelled ? 'st-cancel' : is2Hr ? 'st-extend' : '');
    }
  });
}

function generateText(): void {
  updateTimes();
  const dateVal = parseLocalDate(dateInput.value);
  const dayName = dayNameOf(dateVal);
  const activeClasses: AnnouncementEntry[] = [];

  document.querySelectorAll<HTMLElement>('.class-card').forEach((card, i) => {
    const teacherSelect = document.getElementById(`sel-${i}`) as PopoverTrigger | null;
    if (!teacherSelect) return;
    const teacher = teacherSelect.value;
    if (teacher === 'CANCELLED') return;

    const isOnline = (document.getElementById(`chk-online-${i}`) as HTMLInputElement).checked;
    const is2Hr = (document.getElementById(`chk-2hr-${i}`) as HTMLInputElement).checked;

    let subject = '';
    if (currentMode === 'routine') {
      subject = card.querySelector<HTMLElement>('.subject')?.innerText ?? '';
    } else {
      const msub = document.getElementById(`msub-${i}`) as PopoverTrigger | null;
      subject = msub ? msub.value : 'Class';
    }

    const nick = SHORT_NAMES[teacher] ?? teacher;
    let sortTime = 0;
    let displayTime = '';
    let onlineTag = '';

    if (isOnline) {
      const val = (document.getElementById(`time-${i}`) as HTMLElement).dataset['time'] ?? '20:00';
      const [h = 0, m = 0] = val.split(':').map(Number);
      sortTime = h * 60 + m;
      displayTime = formatCustomTime(val);
      onlineTag = ' *(Online Class)*';
    } else if (currentMode === 'manual') {
      const mtimeVal = (document.getElementById(`mtime-${i}`) as HTMLElement).dataset['time'] ?? '09:00';
      const [h = 0, m = 0] = mtimeVal.split(':').map(Number);
      sortTime = h * 60 + m;
      if (is2Hr) {
        const startTimeNoAMPM = minsToStr(sortTime).replace(/\s*(AM|PM)/i, '').trim();
        displayTime = `${startTimeNoAMPM} - ${minsToStr(sortTime + 120 - 5)}`;
      } else {
        displayTime = minsToStr(sortTime);
      }
    } else {
      const labelText = (document.getElementById(`lbl-${i}`) as HTMLElement).innerText;
      sortTime = parseMinutes(labelText);
      if (is2Hr) {
        const startTimeNoAMPM = labelText.replace(/\s*(AM|PM)/i, '').trim();
        displayTime = `${startTimeNoAMPM} - ${minsToStr(sortTime + 120 - 5)}`;
      } else {
        displayTime = labelText;
      }
    }

    activeClasses.push({
      sortTime,
      isOnline,
      text: `\`${displayTime}\`\n*${subject}*${onlineTag}\n_${nick}_`,
    });
  });

  outputArea.value = buildAnnouncement(dateVal, dayName, classroom.selectedClassroom, activeClasses);
  haptic('generate');
  previewBox.style.display = 'block';
  actionBtns.style.display = 'flex';
  requestAnimationFrame(() => {
    previewBox.classList.add('show');
    actionBtns.classList.add('show');
    if (window.matchMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTimeout(() => actionBtns.scrollIntoView({ behavior: 'smooth', block: 'end' }), 60);
    }
  });
}

const COPY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px;"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy';
const COPIED_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px;"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!';

async function copyText(): Promise<void> {
  // Native clipboard first: selecting the textarea would pop the soft keyboard in the APK.
  let success = await copyTextNative(outputArea.value);
  if (!success) {
    outputArea.select();
    outputArea.setSelectionRange(0, 99999);
  }
  if (!success && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(outputArea.value);
      success = true;
    } catch (err) {
      console.warn('Clipboard API failed, attempting execCommand fallback', err);
    }
  }
  if (!success) {
    try {
      success = document.execCommand('copy');
    } catch (err) {
      console.error('execCommand copy failed: ', err);
    }
  }

  if (success) {
    haptic('copy');
    copyBtn.classList.add('copied');
    copyBtn.innerHTML = COPIED_ICON;
    setTimeout(() => {
      copyBtn.classList.remove('copied');
      copyBtn.innerHTML = COPY_ICON;
    }, 2000);
  } else {
    haptic('error');
    alert('Copy failed. Please manually select and copy the text.');
  }
}

async function shareWhatsApp(): Promise<void> {
  haptic('whatsapp');
  const opened = await shareToWhatsApp(outputArea.value);
  if (!opened) {
    haptic('error');
    alert('WhatsApp app is not installed on this phone.');
  }
}

function init(): void {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.value = toDateInputValue(tomorrow);

  dateInput.addEventListener('change', renderCards);
  prevDayBtn.addEventListener('click', () => { haptic('tick'); shiftDate(-1); });
  nextDayBtn.addEventListener('click', () => { haptic('tick'); shiftDate(1); });
  generateBtn.addEventListener('click', generateText);
  copyBtn.addEventListener('click', () => void copyText());
  whatsappBtn.addEventListener('click', () => void shareWhatsApp());
  btnModeRoutine.addEventListener('click', () => { haptic('mode'); switchMode('routine'); });
  btnModeManual.addEventListener('click', () => { haptic('mode'); switchMode('manual'); });

  classroom.onChange = () => { haptic('tick'); hidePreview(); };
  timePicker.init();
  initPopoverEngine();
  classroom.init();
  renderCards();

  // Loading page: logo visible for 1 second, then open the app.
  window.setTimeout(() => {
    const loading = document.getElementById('loadingScreen');
    loading?.classList.add('hide');
    window.setTimeout(() => loading?.remove(), 400);
  }, 1000);

  void initNative(() => {
    if (timePicker.isOpen) { timePicker.close(); return true; }
    if (isPopoverOpen()) { closePopover(); return true; }
    return false;
  });
}

init();
