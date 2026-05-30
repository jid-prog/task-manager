const API = 'http://localhost:3000';

async function register() {
    const full_name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const confirm = document.getElementById('regConfirm').value.trim();

    // ─── VALIDATION ───────────────────────────
    if (!full_name || !email || !password || !confirm) {
        showMessage('All fields are required!', 'error');
        return;
    }

    if (password !== confirm) {
        showMessage('Passwords do not match!', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters!', 'error');
        return;
    }

    // ─── SEND TO BACKEND ──────────────────────
    try {
        const res = await fetch(`${API}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name, email, password })
        });

        const data = await res.json();

        if (res.ok) {
            showMessage('Account created! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showMessage(data.message, 'error');
        }

    } catch (err) {
        showMessage('Cannot connect to server!', 'error');
    }
}

// ─── SHOW MESSAGE ──────────────────────────────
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