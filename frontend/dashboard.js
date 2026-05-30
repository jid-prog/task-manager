const API = 'http://localhost:3000';
const user = JSON.parse(localStorage.getItem('user'));

// ─── CHECK IF LOGGED IN ───────────────────────
if (!user) {
    window.location.href = 'login.html';
}

// ─── SET WELCOME NAME ─────────────────────────
document.getElementById('welcomeName').textContent = `Welcome back, ${user.full_name}!`;

// ─── LOAD DASHBOARD DATA ──────────────────────
loadDashboard();

async function loadDashboard() {
    try {
        const res = await fetch(`${API}/api/tasks?user_id=${user.id}`);
        const tasks = await res.json();

        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'done').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        const inprogress = tasks.filter(t => t.status === 'inprogress').length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

        // ─── UPDATE STAT CARDS ─────────────────
        document.getElementById('totalCount').textContent = total;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('inprogressCount').textContent = inprogress;

        // ─── UPDATE PROGRESS BAR ───────────────
        document.getElementById('progressPct').textContent = `${percentage}%`;
        document.getElementById('progressFill').style.width = `${percentage}%`;

        // ─── RENDER RECENT TASKS ───────────────
        renderRecentTasks(tasks.slice(0, 5));

    } catch (err) {
        console.log('Error loading dashboard:', err);
    }
}

// ─── RENDER RECENT TASKS ──────────────────────
function renderRecentTasks(tasks) {
    const emptyState = document.getElementById('emptyState');
    const recentTable = document.getElementById('recentTable');
    const recentBody = document.getElementById('recentBody');

    if (tasks.length === 0) {
        emptyState.style.display = 'flex';
        recentTable.style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    recentTable.style.display = 'table';
    recentBody.innerHTML = '';

    tasks.forEach((task, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${task.title}</td>
            <td>${task.description || '—'}</td>
            <td><span class="badge ${task.priority}">${task.priority}</span></td>
            <td><span class="badge ${task.status}">${task.status}</span></td>
        `;
        recentBody.appendChild(row);
    });
}