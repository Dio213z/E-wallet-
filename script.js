// State Management
const STORAGE_KEY = 'ewallet_app_data';
let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    users: [],
    transactions: [],
    currentUser: null
};

// Admin Credentials
const ADMIN_CREDENTIALS = {
    username: 'Diorezky213zadmin',
    password: 'Dio213z'
};

function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// Rupiah Formatting
function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

// Notification System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) {
        const div = document.createElement('div');
        div.id = 'toast-container';
        div.className = 'toast-container';
        document.body.appendChild(div);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type} glass`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"
           style="color: var(--${type === 'success' ? 'success' : 'danger'})"></i>
        <span>${message}</span>
    `;

    document.getElementById('toast-container').appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Session Check
function checkSession(requiredRole = 'user') {
    if (!appData.currentUser) {
        window.location.href = 'login.html';
        return;
    }

    if (requiredRole === 'admin' && appData.currentUser.role !== 'admin') {
        window.location.href = 'user-dashboard.html';
        return;
    }

    if (requiredRole === 'user' && appData.currentUser.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
        return;
    }
}

// Logout
function logout() {
    appData.currentUser = null;
    saveToStorage();
    window.location.href = 'login.html';
}

// Sidebar logic
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Active link highlighting
    const currentPath = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
});
