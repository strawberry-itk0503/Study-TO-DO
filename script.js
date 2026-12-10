
// ToDoの追加・完了・削除・教科別表示
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const subjectSelect = document.getElementById('subject-select');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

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

render();

// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const subject = subjectSelect.value;

  if (!text || !subject) return;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    subject: subject,
    completed: false
  });

  input.value = '';
  subjectSelect.value = '';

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

    // 以前のデータにも対応する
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
}

// 画面の描画
function render() {
  list.replaceChildren();

  // ToDoがない場合
  emptyMessage.hidden = todos.length > 0;

  if (todos.length === 0) return;

  // 教科ごとにグループを作成
  for (const subject of subjects) {

    const subjectTodos = todos.filter(
      todo => todo.subject === subject.name
    );

    // ToDoがない教科は表示しない
    if (subjectTodos.length === 0) continue;

    // 教科グループ
    const group = document.createElement('section');
    group.className = 'subject-group ' + subject.className;

    // 教科名
    const heading = document.createElement('h3');
    heading.className = 'subject-heading';
    heading.textContent = subject.name;

    // ToDo一覧
    const todoList = document.createElement('ul');
    todoList.className = 'group-todo-list';

    // 各ToDoを表示
    for (const todo of subjectTodos) {

      const item = document.createElement('li');

      item.className =
        'todo-item' +
        (todo.completed ? ' completed' : '');

      // チェックボックス
      const check = document.createElement('input');

      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);

      check.setAttribute(
        'aria-label',
        todo.text + 'を完了にする'
      );

      check.addEventListener('change', () => {
        todo.completed = check.checked;
        saveAndRender();
      });

      // ToDoの文字
      const text = document.createElement('span');

      text.className = 'todo-text';
      text.textContent = todo.text;

      // 削除ボタン
      const deleteButton = document.createElement('button');

      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';
      deleteButton.textContent = '削除';

      deleteButton.setAttribute(
        'aria-label',
        todo.text + 'を削除'
      );

      deleteButton.addEventListener('click', () => {
        todos = todos.filter(
          item => item.id !== todo.id
        );

        saveAndRender();
      });

      // ToDoを一覧に追加
      item.append(check, text, deleteButton);
      todoList.append(item);
    }

    // 教科グループを完成させる
    group.append(heading, todoList);
    list.append(group);
  }
}

