(() => {
  const CIRCUMFERENCE = 2 * Math.PI * 78;
  const STORAGE_KEY = 'pulse_focus_state_v1';

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  })();

  let totalSeconds = 25 * 60;
  let remainingSeconds = 25 * 60;
  let running = false;
  let intervalId = null;
  let sessions = Number(saved.sessions || 0);
  let totalMinutes = Number(saved.totalMinutes || 0);
  let tasks = Array.isArray(saved.tasks)
    ? saved.tasks
    : [
        { id: '1', title: 'Review iOS safe-area layout', done: true },
        { id: '2', title: 'Ship first IPA build', done: false }
      ];

  const displayEl = document.getElementById('timer-display');
  const labelEl = document.getElementById('timer-label');
  const ringEl = document.getElementById('ring-fill');
  const toggleBtn = document.getElementById('toggle-timer-btn');
  const resetBtn = document.getElementById('reset-btn');
  const sessionsEl = document.getElementById('sessions-count');
  const minutesEl = document.getElementById('minutes-count');
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const taskList = document.getElementById('task-list');

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions, totalMinutes, tasks }));
    } catch {}
  }

  function renderTimer() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    displayEl.textContent = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    const ratio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    ringEl.style.strokeDasharray = String(CIRCUMFERENCE);
    ringEl.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));
    toggleBtn.textContent = running ? 'Pause Focus' : 'Start Focus';
    sessionsEl.textContent = String(sessions);
    minutesEl.textContent = String(totalMinutes);
  }

  function stopTimer() {
    running = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    renderTimer();
  }

  function startTimer() {
    if (running) return;
    running = true;
    intervalId = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds -= 1;
        renderTimer();
      } else {
        stopTimer();
        sessions += 1;
        totalMinutes += Math.round(totalSeconds / 60);
        remainingSeconds = totalSeconds;
        persist();
        renderTimer();
      }
    }, 1000);
    renderTimer();
  }

  toggleBtn.addEventListener('click', () => {
    if (running) stopTimer();
    else startTimer();
  });

  resetBtn.addEventListener('click', () => {
    stopTimer();
    remainingSeconds = totalSeconds;
    renderTimer();
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.getAttribute('data-minutes') || 25);
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      stopTimer();
      totalSeconds = mins * 60;
      remainingSeconds = totalSeconds;
      labelEl.textContent = mins <= 5 ? 'Short Break' : 'Deep Focus';
      renderTimer();
    });
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.querySelector('[data-panel="' + target + '"]');
      if (panel) panel.classList.add('active');
    });
  });

  function renderTasks() {
    taskList.innerHTML = '';
    if (tasks.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'task-row';
      empty.style.color = '#8e8e93';
      empty.textContent = 'No tasks yet. Add one above.';
      taskList.appendChild(empty);
      return;
    }
    tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-row';

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'task-toggle' + (task.done ? ' done' : '');
      const dot = document.createElement('span');
      dot.className = 'check-dot';
      dot.textContent = task.done ? '✓' : '';
      const text = document.createElement('span');
      text.textContent = task.title;
      toggle.append(dot, text);
      toggle.addEventListener('click', () => {
        task.done = !task.done;
        persist();
        renderTasks();
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'del-btn';
      del.setAttribute('aria-label', 'Delete task');
      del.textContent = '×';
      del.addEventListener('click', () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        persist();
        renderTasks();
      });

      li.append(toggle, del);
      taskList.appendChild(li);
    });
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;
    tasks.unshift({ id: String(Date.now()), title, done: false });
    taskInput.value = '';
    persist();
    renderTasks();
  });

  renderTimer();
  renderTasks();
})();