document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const tasksContainer = document.getElementById('tasksContainer');
    const emptyState = document.getElementById('emptyState');
    const totalTasksSpan = document.getElementById('totalTasks');
    const completedTasksSpan = document.getElementById('completedTasks');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const editModal = document.getElementById('editModal');
    const editTaskInput = document.getElementById('editTaskInput');
    const modalCancelBtn = document.getElementById('modalCancelBtn');
    const modalSaveBtn = document.getElementById('modalSaveBtn');
    const themeToggle = document.getElementById('themeToggle');
    const progressFill = document.getElementById('progressFill');
    const progressLabel = document.getElementById('progressLabel');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let currentEditId = null;

    // Initialize the app
    function init() {
        initTheme();
        renderTasks();
        updateStats();

        // Event listeners
        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') addTask();
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                currentFilter = this.getAttribute('data-filter');
                renderTasks();
            });
        });

        modalCancelBtn.addEventListener('click', closeEditModal);
        modalSaveBtn.addEventListener('click', saveEditedTask);
        editModal.addEventListener('click', function(e) {
            if (e.target === editModal) closeEditModal();
        });

        clearCompletedBtn.addEventListener('click', clearCompleted);
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Theme handling
    function initTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }
    }

    function toggleTheme() {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const current = document.documentElement.getAttribute('data-theme') || (prefersDark ? 'dark' : 'light');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    }

    // Add a new task
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            timestamp: new Date().toISOString()
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        updateStats();

        taskInput.value = '';
        taskInput.focus();
    }

    // Toggle task completion
    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });

        saveTasks();
        renderTasks();
        updateStats();
    }

    // Delete a task
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }

    // Remove all completed tasks
    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
    }

    // Open edit modal
    function openEditModal(id) {
        const task = tasks.find(task => task.id === id);
        if (task) {
            editTaskInput.value = task.text;
            currentEditId = id;
            editModal.style.display = 'flex';
            editTaskInput.focus();
        }
    }

    // Close edit modal
    function closeEditModal() {
        editModal.style.display = 'none';
        currentEditId = null;
    }

    // Save edited task
    function saveEditedTask() {
        if (currentEditId === null) return;

        const newText = editTaskInput.value.trim();
        if (newText === '') return;

        tasks = tasks.map(task => {
            if (task.id === currentEditId) {
                return { ...task, text: newText };
            }
            return task;
        });

        saveTasks();
        renderTasks();
        closeEditModal();
    }

    // Save tasks to localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Build a single task element (uses DOM APIs, not innerHTML, to keep user text safe)
    function buildTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task ${task.completed ? 'completed' : ''}`;

        const checkBtn = document.createElement('button');
        checkBtn.className = 'task-check';
        checkBtn.innerHTML = task.completed ? '<i class="fas fa-check"></i>' : '';
        checkBtn.addEventListener('click', () => toggleTask(task.id));

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text;

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'task-edit';
        editBtn.innerHTML = '<i class="fas fa-pen"></i>';
        editBtn.addEventListener('click', () => openEditModal(task.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-delete';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        taskElement.appendChild(checkBtn);
        taskElement.appendChild(textSpan);
        taskElement.appendChild(actions);

        return taskElement;
    }

    // Render tasks based on current filter
    function renderTasks() {
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        tasksContainer.innerHTML = '';

        if (filteredTasks.length === 0) {
            tasksContainer.appendChild(emptyState);
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        filteredTasks.forEach(task => {
            tasksContainer.appendChild(buildTaskElement(task));
        });
    }

    // Update task statistics
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

        totalTasksSpan.innerHTML = `<i class="fas fa-list-ul"></i> ${total} total`;
        completedTasksSpan.innerHTML = `<i class="fas fa-circle-check"></i> ${completed} done`;

        progressFill.style.width = `${percent}%`;
        progressLabel.textContent = `${percent}%`;
    }

    // Initialize the application
    init();
});
