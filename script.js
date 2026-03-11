// js/script.js

// ==================== Global Variables ====================
let timerInterval = null;
let timerSeconds = 25 * 60; // 25 menit
let timerRunning = false;
let tasks = [];
let links = [];
let userName = localStorage.getItem('userName') || '';
let theme = localStorage.getItem('theme') || 'light';

// ==================== DOM Elements ====================
const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');
const greetingEl = document.getElementById('greeting');
const nameInput = document.getElementById('nameInput');
const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startTimer');
const stopBtn = document.getElementById('stopTimer');
const resetBtn = document.getElementById('resetTimer');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTask');
const taskList = document.getElementById('taskList');
const sortTasksBtn = document.getElementById('sortTasks');
const linkNameInput = document.getElementById('linkName');
const linkUrlInput = document.getElementById('linkUrl');
const addLinkBtn = document.getElementById('addLink');
const linksContainer = document.getElementById('linksContainer');
const toggleThemeBtn = document.getElementById('toggleTheme');

// ==================== Initialization ====================
function init() {
    // Muat tasks dari localStorage
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    // Muat links dari localStorage
    const storedLinks = localStorage.getItem('links');
    if (storedLinks) {
        links = JSON.parse(storedLinks);
    }
    // Muat nama
    nameInput.value = userName;
    // Set tema
    if (theme === 'dark') {
        document.body.classList.add('dark');
        toggleThemeBtn.textContent = 'Light Mode';
    } else {
        toggleThemeBtn.textContent = 'Dark Mode';
    }
    // Jalankan jam
    updateDateTime();
    setInterval(updateDateTime, 1000);
    // Perbarui sapaan
    updateGreeting();
    // Render tasks dan links
    renderTasks();
    renderLinks();
    // Perbarui tampilan timer
    updateTimerDisplay();
}

// ==================== Date & Time ====================
function updateDateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateString = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    timeEl.textContent = timeString;
    dateEl.textContent = dateString;
    updateGreeting(); // perbarui sapaan setiap detik (jam berubah)
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = '';
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 18) greeting = 'Good Afternoon';
    else greeting = 'Good Evening';
    if (userName) {
        greeting += ', ' + userName;
    }
    greetingEl.textContent = greeting;
}

nameInput.addEventListener('input', (e) => {
    userName = e.target.value;
    localStorage.setItem('userName', userName);
    updateGreeting();
});

// ==================== Timer ====================
function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimerDisplay();
        } else {
            stopTimer();
            alert('Time is up!');
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
}

function resetTimer() {
    stopTimer();
    timerSeconds = 25 * 60;
    updateTimerDisplay();
}

startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);

// ==================== To-Do List ====================
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = task.completed ? 'completed' : '';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(task.id));
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;
        // Tombol Edit
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => editTask(task.id));
        // Tombol Hapus
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return;
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newText = prompt('Edit task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            saveTasks();
            renderTasks();
        }
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function sortTasks() {
    // Urutkan berdasarkan abjad
    tasks.sort((a, b) => a.text.localeCompare(b.text));
    saveTasks();
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
sortTasksBtn.addEventListener('click', sortTasks);

// ==================== Quick Links ====================
function renderLinks() {
    linksContainer.innerHTML = '';
    links.forEach((link, index) => {
        const linkDiv = document.createElement('div');
        linkDiv.className = 'link-item';
        const a = document.createElement('a');
        a.href = link.url;
        a.target = '_blank';
        a.className = 'link-button';
        a.textContent = link.name;
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'X';
        deleteBtn.style.marginLeft = '5px';
        deleteBtn.addEventListener('click', () => deleteLink(index));
        linkDiv.appendChild(a);
        linkDiv.appendChild(deleteBtn);
        linksContainer.appendChild(linkDiv);
    });
}

function addLink() {
    const name = linkNameInput.value.trim();
    let url = linkUrlInput.value.trim();
    if (name === '' || url === '') return;
    // Pastikan URL memiliki protokol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }
    links.push({ name, url });
    saveLinks();
    renderLinks();
    linkNameInput.value = '';
    linkUrlInput.value = '';
}

function deleteLink(index) {
    links.splice(index, 1);
    saveLinks();
    renderLinks();
}

function saveLinks() {
    localStorage.setItem('links', JSON.stringify(links));
}

addLinkBtn.addEventListener('click', addLink);
linkUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addLink();
});

// ==================== Theme Toggle ====================
toggleThemeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    if (document.body.classList.contains('dark')) {
        theme = 'dark';
        toggleThemeBtn.textContent = 'Light Mode';
    } else {
        theme = 'light';
        toggleThemeBtn.textContent = 'Dark Mode';
    }
    localStorage.setItem('theme', theme);
});

// ==================== Start ====================
init();