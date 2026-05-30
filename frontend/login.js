const API = 'http://localhost:3000';

async function login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        showMessage('All fields are required!', 'error');
        return;
    }

    try {
        const res = await fetch(`${API}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showMessage(data.message, 'error');
        }

    } catch (err) {
        showMessage('Cannot connect to server!', 'error');
    }
}

function showMessage(msg, type) {
    let box = document.getElementById('msgBox');
    if (!box) {
        box = document.createElement('div');
        box.id = 'msgBox';
        document.querySelector('.auth-card').prepend(box);
    }
    box.textContent = msg;
    box.className = `msg-box ${type}`;
}