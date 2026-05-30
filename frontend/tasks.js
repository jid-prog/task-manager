const API = 'http://localhost:3000';
const user = JSON.parse(localStorage.getItem('user'));

// ─── CHECK IF LOGGED IN ───────────────────────
if (!user) {
    window.location.href = 'login.html';
}

let editingId = null;

// ─── LOAD TASKS ON PAGE LOAD ──────────────────
loadTasks();

async function loadTasks() {
    try {
        const res = await fetch(`${API}/api/tasks?user_id=${user.id}`);
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.log('Error loading tasks:', err);
    }
}

// ─── RENDER TASKS INTO TABLE ──────────────────
function renderTasks(tasks) {
    const tbody = document.getElementById('taskTableBody');
    const emptyState = document.getElementById('emptyState');

    tbody.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    tasks.forEach((task, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${task.title}</td>
            <td>${task.description || '—'}</td>
            <td><span class="badge ${task.priority}">${task.priority}</span></td>
            <td><span class="badge ${task.status}">${task.status}</span></td>
            <td>${task.due_date ? task.due_date.split('T')[0] : '—'}</td>
            <td class="actions">
                <button class="btn-edit" onclick="editTask(${task.id}, '${task.title}', '${task.description || ''}', '${task.priority}', '${task.status}', '${task.due_date ? task.due_date.split('T')[0] : ''}')">Edit</button>
                <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ─── SAVE TASK (ADD OR EDIT) ──────────────────
async function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDesc').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const due_date = document.getElementById('taskDate').value;

    if (!title) {
        showMessage('Title is required!', 'error');
        return;
    }

    try {
        let res;

        if (editingId) {
            // ─── EDIT ──────────────────────────
            res = await fetch(`${API}/api/tasks/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description, priority, status, due_date })
            });
        } else {
            // ─── ADD ───────────────────────────
            res = await fetch(`${API}/api/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id, title, description, priority, status, due_date })
            });
        }

        const data = await res.json();

        if (res.ok) {
            showMessage(editingId ? 'Task updated!' : 'Task added!', 'success');
            cancelEdit();
            loadTasks();
        } else {
            showMessage(data.message, 'error');
        }

    } catch (err) {
        showMessage('Cannot connect to server!', 'error');
    }
}

// ─── EDIT TASK ────────────────────────────────
function editTask(id, title, description, priority, status, due_date) {
    editingId = id;
    document.getElementById('formTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = title;
    document.getElementById('taskDesc').value = description;
    document.getElementById('taskPriority').value = priority;
    document.getElementById('taskStatus').value = status;
    document.getElementById('taskDate').value = due_date;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── DELETE TASK ──────────────────────────────
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const res = await fetch(`${API}/api/tasks/${id}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            showMessage('Task deleted!', 'success');
            loadTasks();
        }
    } catch (err) {
        showMessage('Cannot connect to server!', 'error');
    }
}

// ─── CANCEL EDIT ─────────────────────────────
function cancelEdit() {
    editingId = null;
    document.getElementById('formTitle').textContent = 'Add New Task';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskPriority').value = 'high';
    document.getElementById('taskStatus').value = 'pending';
    document.getElementById('taskDate').value = '';
}

// ─── SEARCH TASKS ─────────────────────────────
async function searchTasks(keyword) {
    if (keyword.trim() === '') {
        loadTasks();
        return;
    }
    try {
        const res = await fetch(`${API}/api/tasks/search?user_id=${user.id}&keyword=${keyword}`);
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.log('Error searching:', err);
    }
}

// ─── SHOW MESSAGE ─────────────────────────────
function showMessage(msg, type) {
    let box = document.getElementById('msgBox');
    if (!box) {
        box = document.createElement('div');
        box.id = 'msgBox';
        document.querySelector('.dash-layout').prepend(box);
    }
    box.textContent = msg;
    box.className = `msg-box ${type}`;
    setTimeout(() => { box.textContent = ''; }, 3000);
}