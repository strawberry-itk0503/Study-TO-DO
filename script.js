// ToDoの追加・完了・削除・教科別表示・予定カレンダー・勉強時間記録

const STORAGE_KEY = 'class-todo-items-v1';
const STUDY_STORAGE_KEY = 'class-study-time-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const subjectSelect = document.getElementById('subject-select');
const dateInput = document.getElementById('todo-date');

const datePickerButton = document.getElementById('date-picker-button');
const datePickerText = document.getElementById('date-picker-text');
const calendarPopup = document.getElementById('calendar-popup');
const calendarMonth = document.getElementById('calendar-month');
const calendarDays = document.getElementById('calendar-days');
const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');
const clearDateButton = document.getElementById('clear-date');
const todayDateButton = document.getElementById('today-date');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const overdueList = document.getElementById('overdue-list');
const overdueEmptyMessage = document.getElementById('overdue-empty-message');

// 右側カレンダー
const scheduleMonth = document.getElementById('schedule-month');
const scheduleDays = document.getElementById('schedule-days');
const schedulePrev = document.getElementById('schedule-prev');
const scheduleNext = document.getElementById('schedule-next');
const agendaTitle = document.getElementById('agenda-title');
const agendaList = document.getElementById('agenda-list');

// 勉強時間の記録用
const studyWeekDays = document.getElementById('study-week-days');
const studyWeekLabel = document.getElementById('study-week-label');
const studyPrevWeek = document.getElementById('study-prev-week');
const studyNextWeek = document.getElementById('study-next-week');
const studyHoursInput = document.getElementById('study-hours');
const studyMinutesInput = document.getElementById('study-minutes');
const studySelectedDateLabel = document.getElementById('study-selected-date');
const saveStudyButton = document.getElementById('save-study-time');
const resetStudyButton = document.getElementById('reset-study-time');
const studyWeekTotal = document.getElementById('study-week-total');

// 教科の表示順とカラー用クラス
const subjects = [
  { name: '数学', className: 'subject-math' },
  { name: '英語系', className: 'subject-english' },
  { name: '国語系', className: 'subject-japanese' },
  { name: '社会系', className: 'subject-social' },
  { name: '理科系', className: 'subject-science' },
  { name: 'その他', className: 'subject-other' },
  { name: '未分類', className: 'subject-other' }
];

let todos = loadTodos();
let studyTimes = loadStudyTimes();

// 入力用カレンダーの年月
const now = new Date();
let calendarYear = now.getFullYear();
let calendarMonthIndex = now.getMonth();

// 右側カレンダーの年月と選択日
let scheduleYear = now.getFullYear();
let scheduleMonthIndex = now.getMonth();
let selectedScheduleDate = toDateString(now);

// 勉強時間カレンダーの選択日と週
let selectedStudyDate = toDateString(now);
let studyWeekStart = getMonday(now);

// 初期表示
render();
updateDateButton();
renderCalendar();
renderScheduleCalendar();
updateStudyInputs();
renderStudyCalendar();

// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const subject = subjectSelect.value;
  const date = dateInput.value;

  if (!text || !subject) return;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    subject: subject,
    date: date,
    completed: false
  });

  input.value = '';
  subjectSelect.value = '';
  dateInput.value = '';

  updateDateButton();
  closeCalendar();

  saveAndRender();
  input.focus();
});

// 保存データの読み込み
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) return [];

    return stored
      .filter(todo => todo && typeof todo === 'object')
      .map(todo => ({
        id: todo.id || crypto.randomUUID(),
        text: typeof todo.text === 'string' ? todo.text : '',
        subject: subjects.some(
          subject => subject.name === todo.subject
        ) && todo.subject !== '未分類'
          ? todo.subject
          : '未分類',
        date: typeof todo.date === 'string' ? todo.date : '',
        completed: Boolean(todo.completed)
      }))
      .filter(todo => todo.text !== '');

  } catch {
    return [];
  }
}

// 保存して画面を更新
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
  renderScheduleCalendar();
}

// 日付をYYYY-MM-DD形式にする
function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// 日付を見やすい形式にする
function formatDate(date) {
  if (!date) return '';

  const parts = date.split('-');

  if (parts.length !== 3) return date;

  return `${Number(parts[1])}/${Number(parts[2])}`;
}

// 日付選択ボタンの表示更新
function updateDateButton() {
  if (dateInput.value) {
    datePickerText.textContent = dateInput.value.replaceAll('-', '/');
    datePickerButton.classList.add('has-date');
  } else {
    datePickerText.textContent = '日付を選択する';
    datePickerButton.classList.remove('has-date');
  }
}

// カレンダーを開く・閉じる
datePickerButton.addEventListener('click', () => {
  if (calendarPopup.hidden) {
    if (dateInput.value) {
      const parts = dateInput.value.split('-').map(Number);
      calendarYear = parts[0];
      calendarMonthIndex = parts[1] - 1;
    } else {
      const today = new Date();
      calendarYear = today.getFullYear();
      calendarMonthIndex = today.getMonth();
    }

    renderCalendar();
    calendarPopup.hidden = false;
    datePickerButton.setAttribute('aria-expanded', 'true');
  } else {
    closeCalendar();
  }
});

function closeCalendar() {
  calendarPopup.hidden = true;
  datePickerButton.setAttribute('aria-expanded', 'false');
}

// 前の月
prevMonthButton.addEventListener('click', () => {
  calendarMonthIndex--;

  if (calendarMonthIndex < 0) {
    calendarMonthIndex = 11;
    calendarYear--;
  }

  renderCalendar();
});

// 次の月
nextMonthButton.addEventListener('click', () => {
  calendarMonthIndex++;

  if (calendarMonthIndex > 11) {
    calendarMonthIndex = 0;
    calendarYear++;
  }

  renderCalendar();
});

// 今日を選択
todayDateButton.addEventListener('click', () => {
  selectDate(new Date());
});

// 日付をクリア
clearDateButton.addEventListener('click', () => {
  dateInput.value = '';
  updateDateButton();
  closeCalendar();
});

// 日付を選択する
function selectDate(date) {
  dateInput.value = toDateString(date);

  updateDateButton();
  closeCalendar();
}

// カレンダーを描画する共通処理
function createCalendarDays(container, year, month, selectedDate, onSelect) {
  container.replaceChildren();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const previousMonthLastDate = new Date(year, month, 0).getDate();

  const todayString = toDateString(new Date());

  for (let i = 0; i < 42; i++) {
    let day;
    let date;
    let isOtherMonth = false;

    if (i < firstDay) {
      day = previousMonthLastDate - firstDay + i + 1;
      date = new Date(year, month - 1, day);
      isOtherMonth = true;
    } else if (i >= firstDay + lastDate) {
      day = i - firstDay - lastDate + 1;
      date = new Date(year, month + 1, day);
      isOtherMonth = true;
    } else {
      day = i - firstDay + 1;
      date = new Date(year, month, day);
    }

    const dateString = toDateString(date);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'calendar-day';
    button.textContent = day;

    if (isOtherMonth) {
      button.classList.add('other-month');
    }

    if (dateString === todayString) {
      button.classList.add('today');
    }

    if (dateString === selectedDate) {
      button.classList.add('selected');
    }

    button.setAttribute(
      'aria-label',
      `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    );

    button.addEventListener('click', () => {
      onSelect(date);
    });

    container.append(button);
  }
}

// 入力用カレンダーを描画
function renderCalendar() {
  calendarMonth.textContent =
    `${calendarYear}年 ${calendarMonthIndex + 1}月`;

  createCalendarDays(
    calendarDays,
    calendarYear,
    calendarMonthIndex,
    dateInput.value,
    selectDate
  );
}

// カレンダーの外側をクリックしたら閉じる
document.addEventListener('click', (event) => {
  if (
    !calendarPopup.hidden &&
    !event.target.closest('.date-picker')
  ) {
    closeCalendar();
  }
});

// Escapeキーで閉じる
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !calendarPopup.hidden) {
    closeCalendar();
    datePickerButton.focus();
  }
});

// ToDoを日付順に並べ替える
function sortTodos(todoList) {
  return todoList
    .map((todo, index) => ({
      todo,
      originalIndex: index
    }))
    .sort((a, b) => {
      if (a.todo.date && b.todo.date) {
        const comparison = a.todo.date.localeCompare(b.todo.date);

        if (comparison !== 0) return comparison;
      }

      if (a.todo.date && !b.todo.date) return -1;
      if (!a.todo.date && b.todo.date) return 1;

      return a.originalIndex - b.originalIndex;
    })
    .map(item => item.todo);
}

// ToDo一覧の描画
function render() {
  const todayString = toDateString(new Date());

  // 期限が昨日以前で、まだ完了していないToDoを期限切れにする
  const overdueTodos = todos.filter(todo =>
    todo.date && todo.date < todayString && !todo.completed
  );

  const normalTodos = todos.filter(todo =>
    !(todo.date && todo.date < todayString && !todo.completed)
  );

  list.replaceChildren();
  overdueList.replaceChildren();

  emptyMessage.hidden = normalTodos.length > 0;
  overdueEmptyMessage.hidden = overdueTodos.length > 0;

  renderTodoGroups(list, normalTodos);
  renderTodoGroups(overdueList, overdueTodos);
}

// 教科ごとのToDoグループを描画
function renderTodoGroups(container, todoItems) {
  container.replaceChildren();

  for (const subject of subjects) {
    const subjectTodos = todoItems.filter(
      todo => todo.subject === subject.name
    );

    if (subjectTodos.length === 0) continue;

    const sortedTodos = sortTodos(subjectTodos);

    const group = document.createElement('section');
    group.className = 'subject-group ' + subject.className;

    const heading = document.createElement('h3');
    heading.className = 'subject-heading';
    heading.textContent = subject.name;

    const todoList = document.createElement('ul');
    todoList.className = 'group-todo-list';

    for (const todo of sortedTodos) {
      const item = document.createElement('li');
      item.className = 'todo-item' + (todo.completed ? ' completed' : '');

      // チェックボックス
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);
      check.setAttribute('aria-label', todo.text + 'を完了にする');
      check.addEventListener('change', () => {
        todo.completed = check.checked;
        saveAndRender();
      });

      // ToDoの文字
      const text = document.createElement('span');
      text.className = 'todo-text';
      text.textContent = todo.text;
      item.append(check, text);

      // 日付表示
      if (todo.date) {
        const dateLabel = document.createElement('span');
        dateLabel.className = 'todo-date-label';
        dateLabel.textContent = formatDate(todo.date);
        item.append(dateLabel);
      }

      // 削除ボタン
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';
      deleteButton.textContent = '削除';
      deleteButton.setAttribute('aria-label', todo.text + 'を削除');
      deleteButton.addEventListener('click', () => {
        todos = todos.filter(item => item.id !== todo.id);
        saveAndRender();
      });

      item.append(deleteButton);
      todoList.append(item);
    }

    group.append(heading, todoList);
    container.append(group);
  }
}

// 右側カレンダー：前の月
schedulePrev.addEventListener('click', () => {
  scheduleMonthIndex--;

  if (scheduleMonthIndex < 0) {
    scheduleMonthIndex = 11;
    scheduleYear--;
  }

  renderScheduleCalendar();
});

// 右側カレンダー：次の月
scheduleNext.addEventListener('click', () => {
  scheduleMonthIndex++;

  if (scheduleMonthIndex > 11) {
    scheduleMonthIndex = 0;
    scheduleYear++;
  }

  renderScheduleCalendar();
});

// 右側カレンダーの描画
function renderScheduleCalendar() {
  scheduleMonth.textContent =
    `${scheduleYear}年 ${scheduleMonthIndex + 1}月`;

  scheduleDays.replaceChildren();

  const firstDay = new Date(
    scheduleYear,
    scheduleMonthIndex,
    1
  ).getDay();

  const lastDate = new Date(
    scheduleYear,
    scheduleMonthIndex + 1,
    0
  ).getDate();

  const previousMonthLastDate = new Date(
    scheduleYear,
    scheduleMonthIndex,
    0
  ).getDate();

  const todayString = toDateString(new Date());

  for (let i = 0; i < 42; i++) {
    let day;
    let date;
    let isOtherMonth = false;

    if (i < firstDay) {
      day = previousMonthLastDate - firstDay + i + 1;
      date = new Date(scheduleYear, scheduleMonthIndex - 1, day);
      isOtherMonth = true;
    } else if (i >= firstDay + lastDate) {
      day = i - firstDay - lastDate + 1;
      date = new Date(scheduleYear, scheduleMonthIndex + 1, day);
      isOtherMonth = true;
    } else {
      day = i - firstDay + 1;
      date = new Date(scheduleYear, scheduleMonthIndex, day);
    }

    const dateString = toDateString(date);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'schedule-day';

    if (isOtherMonth) {
      button.classList.add('other-month');
    }

    if (dateString === todayString) {
      button.classList.add('today');
    }

    if (dateString === selectedScheduleDate) {
      button.classList.add('selected');
    }

    const number = document.createElement('span');
    number.textContent = day;
    button.append(number);

    // その日に予定があれば印をつける
    const hasSchedule = todos.some(
      todo => todo.date === dateString
    );

    if (hasSchedule) {
      const dot = document.createElement('span');
      dot.className = 'schedule-dot';
      button.append(dot);
    }

    button.setAttribute(
      'aria-label',
      `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    );

    button.addEventListener('click', () => {
      selectedScheduleDate = dateString;
      renderScheduleCalendar();
    });

    scheduleDays.append(button);
  }

  renderAgenda();
}

// 選択した日の予定を表示
function renderAgenda() {
  agendaList.replaceChildren();

  const parts = selectedScheduleDate.split('-').map(Number);

  agendaTitle.textContent =
    `${parts[0]}年${parts[1]}月${parts[2]}日の予定`;

  const dayTodos = todos.filter(
    todo => todo.date === selectedScheduleDate
  );

  if (dayTodos.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'agenda-empty';
    empty.textContent = 'この日の予定はありません。';
    agendaList.append(empty);
    return;
  }

  for (const todo of dayTodos) {
    const item = document.createElement('div');
    item.className = 'agenda-item';

    const subject = document.createElement('span');
    subject.className = 'agenda-subject';
    subject.textContent = todo.subject;

    const text = document.createElement('span');
    text.className = 'agenda-text';
    text.textContent = todo.text;

    if (todo.completed) {
      text.classList.add('agenda-completed');
    }

    item.append(subject, text);
    agendaList.append(item);
  }
}

// ==============================
// 勉強時間の記録機能
// ==============================

// 勉強時間の保存データを読み込む
function loadStudyTimes() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STUDY_STORAGE_KEY) || '{}'
    );

    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
      return {};
    }

    const result = {};

    for (const [date, minutes] of Object.entries(stored)) {
      if (
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isInteger(minutes) &&
        minutes >= 0
      ) {
        result[date] = minutes;
      }
    }

    return result;
  } catch {
    return {};
  }
}

// 月曜日を週の始まりにする
function getMonday(date) {
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const day = monday.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  monday.setDate(monday.getDate() + difference);
  return monday;
}

// 日付に日数を加える
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// 勉強時間を「○時間 ○分」に変換
function formatStudyTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}時間 ${minutes}分`;
}

// 週間カレンダーを描画
function renderStudyCalendar() {
  studyWeekDays.replaceChildren();

  const weekEnd = addDays(studyWeekStart, 6);

  studyWeekLabel.textContent =
    `${studyWeekStart.getFullYear()}/${studyWeekStart.getMonth() + 1}/${studyWeekStart.getDate()} 〜 ` +
    `${weekEnd.getMonth() + 1}/${weekEnd.getDate()}`;

  const weekdays = ['月', '火', '水', '木', '金', '土', '日'];
  const todayString = toDateString(new Date());

  for (let i = 0; i < 7; i++) {
    const date = addDays(studyWeekStart, i);
    const dateString = toDateString(date);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'study-week-day';

    if (dateString === todayString) {
      button.classList.add('today');
    }

    if (dateString === selectedStudyDate) {
      button.classList.add('selected');
    }

    const weekday = document.createElement('span');
    weekday.className = 'study-weekday-name';
    weekday.textContent = weekdays[i];

    const dayNumber = document.createElement('span');
    dayNumber.className = 'study-day-number';
    dayNumber.textContent = date.getDate();

    const recorded = document.createElement('span');
    recorded.className = 'study-recorded';

    const minutes = studyTimes[dateString] || 0;

    recorded.textContent = minutes > 0
      ? formatStudyTime(minutes)
      : '';

    button.append(weekday, dayNumber, recorded);

    button.addEventListener('click', () => {
      selectedStudyDate = dateString;
      updateStudyInputs();
      renderStudyCalendar();
    });

    studyWeekDays.append(button);
  }

  renderStudyWeekTotal();
}

// 選択日の入力欄を更新
function updateStudyInputs() {
  const parts = selectedStudyDate.split('-').map(Number);

  studySelectedDateLabel.textContent =
    `${parts[0]}年${parts[1]}月${parts[2]}日の勉強時間`;

  const totalMinutes = studyTimes[selectedStudyDate] || 0;

  studyHoursInput.value = Math.floor(totalMinutes / 60);
  studyMinutesInput.value = totalMinutes % 60;
}

// 週間合計を計算して表示
function renderStudyWeekTotal() {
  let total = 0;

  for (let i = 0; i < 7; i++) {
    const date = toDateString(addDays(studyWeekStart, i));
    total += studyTimes[date] || 0;
  }

  studyWeekTotal.textContent = formatStudyTime(total);
}

// 勉強時間を保存
saveStudyButton.addEventListener('click', () => {
  const hours = Number(studyHoursInput.value);
  const minutes = Number(studyMinutesInput.value);

  if (
    studyHoursInput.value === '' ||
    studyMinutesInput.value === '' ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 24 ||
    minutes < 0 ||
    minutes > 59
  ) {
    alert('時間は0〜24、分は0〜59の範囲で入力してください。');
    return;
  }

  const totalMinutes = hours * 60 + minutes;

  if (totalMinutes === 0) {
    delete studyTimes[selectedStudyDate];
  } else {
    studyTimes[selectedStudyDate] = totalMinutes;
  }

  localStorage.setItem(
    STUDY_STORAGE_KEY,
    JSON.stringify(studyTimes)
  );

  renderStudyCalendar();
  updateStudyInputs();
});

// 選択した日の勉強時間をリセット
resetStudyButton.addEventListener('click', () => {
  const hasRecord = Object.prototype.hasOwnProperty.call(
    studyTimes,
    selectedStudyDate
  );

  if (!hasRecord) return;

  const parts = selectedStudyDate.split('-').map(Number);
  const dateText = `${parts[0]}年${parts[1]}月${parts[2]}日`;
  const confirmed = confirm(
    `${dateText}の勉強時間の記録をリセットしますか？`
  );

  if (!confirmed) return;

  delete studyTimes[selectedStudyDate];
  localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(studyTimes));

  updateStudyInputs();
  renderStudyCalendar();
});

// 前の週
studyPrevWeek.addEventListener('click', () => {
  studyWeekStart = addDays(studyWeekStart, -7);
  selectedStudyDate = toDateString(studyWeekStart);

  updateStudyInputs();
  renderStudyCalendar();
});

// 次の週
studyNextWeek.addEventListener('click', () => {
  studyWeekStart = addDays(studyWeekStart, 7);
  selectedStudyDate = toDateString(studyWeekStart);

  updateStudyInputs();
  renderStudyCalendar();
});

// ==============================
// タイマー機能
// ==============================
const timerDisplay = document.getElementById('timer-display');
const timerMinutesInput = document.getElementById('timer-minutes');
const timerStartButton = document.getElementById('timer-start');
const timerPauseButton = document.getElementById('timer-pause');
const timerResetButton = document.getElementById('timer-reset');
const timerMessage = document.getElementById('timer-message');

let timerRemainingSeconds = 25 * 60;
let timerInterval = null;
let timerEndTime = null;

function formatTimerTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTimerTime(timerRemainingSeconds);
}

function stopTimerInterval() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerEndTime = null;
}

function finishTimer() {
  stopTimerInterval();
  timerRemainingSeconds = 0;
  updateTimerDisplay();
  timerMessage.textContent = 'おつかれさま！タイマー終了 ♡';
  alert('タイマーが終了しました！');
}

function startTimer() {
  if (timerInterval !== null) return;

  if (timerRemainingSeconds <= 0) {
    resetTimer();
  }

  if (timerRemainingSeconds <= 0) return;

  timerEndTime = Date.now() + timerRemainingSeconds * 1000;
  timerMessage.textContent = '集中タイム！がんばろう ♡';

  timerInterval = setInterval(() => {
    timerRemainingSeconds = Math.max(0, Math.ceil((timerEndTime - Date.now()) / 1000));
    updateTimerDisplay();

    if (timerRemainingSeconds <= 0) {
      finishTimer();
    }
  }, 200);
}

function pauseTimer() {
  if (timerInterval === null) return;

  timerRemainingSeconds = Math.max(0, Math.ceil((timerEndTime - Date.now()) / 1000));
  stopTimerInterval();
  updateTimerDisplay();
  timerMessage.textContent = '一時停止中だよ ♡';

  if (timerRemainingSeconds <= 0) {
    finishTimer();
  }
}

function resetTimer() {
  stopTimerInterval();

  const minutes = Number(timerMinutesInput.value);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    timerMessage.textContent = '1〜180分で設定してね。';
    return;
  }

  timerRemainingSeconds = minutes * 60;
  updateTimerDisplay();
  timerMessage.textContent = '集中して取り組もう ♡';
}

timerStartButton.addEventListener('click', startTimer);
timerPauseButton.addEventListener('click', pauseTimer);
timerResetButton.addEventListener('click', resetTimer);
timerMinutesInput.addEventListener('change', () => {
  if (timerInterval === null) resetTimer();
});
updateTimerDisplay();

// ==============================
// ストップウォッチ機能
// ==============================
const stopwatchDisplay = document.getElementById('stopwatch-display');
const stopwatchStartButton = document.getElementById('stopwatch-start');
const stopwatchPauseButton = document.getElementById('stopwatch-pause');
const stopwatchResetButton = document.getElementById('stopwatch-reset');

let stopwatchElapsedMilliseconds = 0;
let stopwatchStartedAt = null;
let stopwatchInterval = null;

function formatStopwatchTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateStopwatchDisplay() {
  let elapsed = stopwatchElapsedMilliseconds;
  if (stopwatchStartedAt !== null) {
    elapsed += Date.now() - stopwatchStartedAt;
  }
  stopwatchDisplay.textContent = formatStopwatchTime(elapsed);
}

function startStopwatch() {
  if (stopwatchInterval !== null) return;

  stopwatchStartedAt = Date.now();
  stopwatchInterval = setInterval(updateStopwatchDisplay, 100);
}

function pauseStopwatch() {
  if (stopwatchInterval === null) return;

  stopwatchElapsedMilliseconds += Date.now() - stopwatchStartedAt;
  clearInterval(stopwatchInterval);
  stopwatchInterval = null;
  stopwatchStartedAt = null;
  updateStopwatchDisplay();
}

function resetStopwatch() {
  if (stopwatchInterval !== null) {
    clearInterval(stopwatchInterval);
  }

  stopwatchInterval = null;
  stopwatchStartedAt = null;
  stopwatchElapsedMilliseconds = 0;
  updateStopwatchDisplay();
}

stopwatchStartButton.addEventListener('click', startStopwatch);
stopwatchPauseButton.addEventListener('click', pauseStopwatch);
stopwatchResetButton.addEventListener('click', resetStopwatch);
updateStopwatchDisplay();