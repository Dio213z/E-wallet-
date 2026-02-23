// State Management
let users = JSON.parse(localStorage.getItem('users')) || [
    { name: 'Admin', email: 'admin@paymodern.com', password: 'admin', balance: 0, role: 'admin' }
];
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// DOM Elements
const authSection = document.getElementById('auth-section');
const userSection = document.getElementById('user-section');
const adminSection = document.getElementById('admin-section');
const loginFormContainer = document.getElementById('login-form-container');
const registerFormContainer = document.getElementById('register-form-container');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    if (currentUser) {
        if (currentUser.role === 'admin') {
            showSection('admin');
            updateAdminDashboard();
        } else {
            showSection('user');
            updateUserDashboard();
        }
    } else {
        showSection('auth');
    }
    setupEventListeners();
}

function saveData() {
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
}

// Navigation Logic
function showSection(section) {
    authSection.style.display = section === 'auth' ? 'flex' : 'none';
    userSection.style.display = section === 'user' ? 'flex' : 'none';
    adminSection.style.display = section === 'admin' ? 'flex' : 'none';
}

function switchPage(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.style.display = 'none');
    document.getElementById(`page-${pageId}`).style.display = 'flex';

    // Update sidebar active state
    document.querySelectorAll('.sidebar-nav li').forEach(li => {
        li.classList.remove('active');
        if (li.getAttribute('data-page') === pageId) {
            li.classList.add('active');
        }
    });
}

function switchAdminPage(pageId) {
    const pages = document.querySelectorAll('.admin-page');
    pages.forEach(p => p.style.display = 'none');
    document.getElementById(pageId).style.display = 'block';

    document.querySelectorAll('.sidebar-nav li').forEach(li => {
        li.classList.remove('active');
        if (li.getAttribute('data-admin-page') === pageId) {
            li.classList.add('active');
        }
    });
}

// Event Listeners Setup
function setupEventListeners() {
    // Auth Toggles
    document.getElementById('show-register').onclick = (e) => {
        e.preventDefault();
        loginFormContainer.style.display = 'none';
        registerFormContainer.style.display = 'block';
    };
    document.getElementById('show-login').onclick = (e) => {
        e.preventDefault();
        registerFormContainer.style.display = 'none';
        loginFormContainer.style.display = 'block';
    };

    // User Sidebar Navigation
    document.querySelectorAll('[data-page]').forEach(li => {
        li.onclick = () => switchPage(li.getAttribute('data-page'));
    });

    // Admin Sidebar Navigation
    document.querySelectorAll('[data-admin-page]').forEach(li => {
        li.onclick = () => switchAdminPage(li.getAttribute('data-admin-page'));
    });

    // Logout
    document.getElementById('logout-btn').onclick = logout;
    document.getElementById('admin-logout-btn').onclick = logout;

    // Forms
    document.getElementById('login-form').onsubmit = handleLogin;
    document.getElementById('register-form').onsubmit = handleRegister;
    document.getElementById('topup-form').onsubmit = handleTopUp;
    document.getElementById('deposit-form').onsubmit = handleDeposit;

    // Modals
    document.querySelector('.close-modal').onclick = () => {
        document.getElementById('topup-modal').style.display = 'none';
    };
    window.onclick = (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    };

    // Top Up Amount change listener
    document.getElementById('topup-amount').oninput = updateTopUpSummary;

    // Admin Forms
    document.getElementById('adjust-balance-form').onsubmit = handleAdjustBalance;
    document.querySelector('.close-modal-balance').onclick = () => {
        document.getElementById('user-balance-modal').style.display = 'none';
    };
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        saveData();
        if (user.role === 'admin') {
            showSection('admin');
            updateAdminDashboard();
        } else {
            showSection('user');
            updateUserDashboard();
        }
        showNotification(`Welcome back, ${user.name}!`);
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    if (users.find(u => u.email === email)) {
        showNotification('Email already registered', 'error');
        return;
    }

    const newUser = {
        name,
        email,
        password,
        balance: 0,
        role: 'user'
    };

    users.push(newUser);
    currentUser = newUser;
    saveData();
    showSection('user');
    updateUserDashboard();
    showNotification('Account created successfully!');

    // Reset form and toggle
    document.getElementById('register-form').reset();
    registerFormContainer.style.display = 'none';
    loginFormContainer.style.display = 'block';
}

function logout() {
    currentUser = null;
    saveData();
    showSection('auth');
}

// User Dashboard Functions
function updateUserDashboard() {
    if (!currentUser) return;

    // Update Display
    document.getElementById('user-display-name').textContent = currentUser.name;
    const formattedBalance = formatCurrency(currentUser.balance);
    document.getElementById('user-display-balance').textContent = formattedBalance;
    document.getElementById('home-balance').textContent = formattedBalance;

    // Update Transaction Lists
    updateTransactionTables();
}

function updateTransactionTables() {
    const userTxs = transactions.filter(tx => tx.userEmail === currentUser.email)
                        .sort((a, b) => new Date(b.date) - new Date(a.date));

    // Recent
    const recentList = document.getElementById('recent-transactions-list');
    recentList.innerHTML = userTxs.slice(0, 5).map(tx => `
        <tr>
            <td>${formatDate(tx.date)}</td>
            <td>${tx.type}</td>
            <td>${tx.target}</td>
            <td>${formatCurrency(tx.amount)}</td>
            <td><span class="status-badge status-${tx.status.toLowerCase()}">${tx.status}</span></td>
        </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center">No transactions yet</td></tr>';

    // Full History
    const fullList = document.getElementById('full-transactions-list');
    fullList.innerHTML = userTxs.map(tx => `
        <tr>
            <td>${formatDate(tx.date)}</td>
            <td>${tx.type}</td>
            <td>${tx.target}</td>
            <td>${formatCurrency(tx.amount)}</td>
            <td>${formatCurrency(tx.fee + tx.tax)}</td>
            <td>${formatCurrency(tx.total)}</td>
            <td><span class="status-badge status-${tx.status.toLowerCase()}">${tx.status}</span></td>
        </tr>
    `).join('') || '<tr><td colspan="7" style="text-align:center">No transactions yet</td></tr>';
}

function openTopUpModal(type) {
    document.getElementById('modal-title').textContent = `Top Up ${type}`;
    document.getElementById('topup-wallet-type').value = type;
    document.getElementById('topup-form').reset();
    document.getElementById('total-deduction').textContent = 'Rp 0';
    document.getElementById('topup-modal').style.display = 'flex';
}

function updateTopUpSummary() {
    const amount = parseInt(document.getElementById('topup-amount').value) || 0;
    if (amount > 0) {
        const fee = 1500;
        const tax = 500;
        const total = amount + fee + tax;
        document.getElementById('total-deduction').textContent = formatCurrency(total);
    } else {
        document.getElementById('total-deduction').textContent = 'Rp 0';
    }
}

function handleTopUp(e) {
    e.preventDefault();
    const type = document.getElementById('topup-wallet-type').value;
    const phone = document.getElementById('topup-phone').value;
    const amount = parseInt(document.getElementById('topup-amount').value);

    const fee = 1500;
    const tax = 500;
    const totalDeduction = amount + fee + tax;

    if (amount < 10000) {
        showNotification('Minimum top up is Rp 10.000', 'error');
        return;
    }

    if (currentUser.balance < totalDeduction) {
        showNotification('Insufficient balance', 'error');
        return;
    }

    // Deduct Balance
    currentUser.balance -= totalDeduction;

    // Add Transaction
    const newTx = {
        id: 'TX' + Date.now(),
        userEmail: currentUser.email,
        userName: currentUser.name,
        type: 'Top Up',
        target: `${type} (${phone})`,
        amount: amount,
        fee: fee,
        tax: tax,
        total: totalDeduction,
        status: 'Success',
        date: new Date().toISOString()
    };

    transactions.push(newTx);

    // Update State
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    users[userIndex].balance = currentUser.balance;

    saveData();
    updateUserDashboard();

    document.getElementById('topup-modal').style.display = 'none';
    showNotification(`Top Up ${type} successful!`);
}

function handleDeposit(e) {
    e.preventDefault();
    const amount = parseInt(document.getElementById('deposit-amount').value);
    const method = document.getElementById('deposit-method').value;

    if (amount < 10000) {
        showNotification('Minimum deposit is Rp 10.000', 'error');
        return;
    }

    // Add Transaction (Pending for admin)
    const newTx = {
        id: 'DEP' + Date.now(),
        userEmail: currentUser.email,
        userName: currentUser.name,
        type: 'Deposit',
        target: method,
        amount: amount,
        fee: 0,
        tax: 0,
        total: amount,
        status: 'Pending',
        date: new Date().toISOString()
    };

    transactions.push(newTx);
    saveData();
    updateUserDashboard();

    document.getElementById('deposit-form').reset();
    showNotification('Deposit request submitted. Waiting for confirmation.');
}

// Helpers
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount).replace('IDR', 'Rp');
}

function formatDate(isoDate) {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(isoDate).toLocaleDateString('id-ID', options);
}

// Admin Dashboard Functions
function updateAdminDashboard() {
    if (!currentUser || currentUser.role !== 'admin') return;

    // Update Stats
    document.getElementById('total-users').textContent = users.filter(u => u.role === 'user').length;
    document.getElementById('total-tx').textContent = transactions.length;

    const totalVolume = transactions.reduce((acc, tx) => acc + tx.total, 0);
    document.getElementById('total-volume').textContent = formatCurrency(totalVolume);

    updateAdminUserList();
    updateAdminTxList();
}

function updateAdminUserList() {
    const userList = document.getElementById('admin-user-list');
    const regularUsers = users.filter(u => u.role === 'user');

    userList.innerHTML = regularUsers.map(u => `
        <tr>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${formatCurrency(u.balance)}</td>
            <td>
                <button onclick="openBalanceModal('${u.email}')" class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;">Adjust</button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4" style="text-align:center">No users found</td></tr>';
}

function updateAdminTxList() {
    const txList = document.getElementById('admin-tx-list');

    txList.innerHTML = transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).map(tx => `
        <tr>
            <td>${tx.userName}</td>
            <td>${tx.type}</td>
            <td>${formatCurrency(tx.total)}</td>
            <td><span class="status-badge status-${tx.status.toLowerCase()}">${tx.status}</span></td>
            <td>
                ${tx.type === 'Deposit' && tx.status === 'Pending' ?
                    `<button onclick="confirmDeposit('${tx.id}')" class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;">Confirm</button>` :
                    '-'}
            </td>
        </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center">No transactions yet</td></tr>';
}

function openBalanceModal(email) {
    document.getElementById('adjust-user-email').value = email;
    document.getElementById('adjust-balance-form').reset();
    document.getElementById('user-balance-modal').style.display = 'flex';
}

function handleAdjustBalance(e) {
    e.preventDefault();
    const email = document.getElementById('adjust-user-email').value;
    const action = document.getElementById('adjust-action').value;
    const amount = parseInt(document.getElementById('adjust-amount').value);

    const userIndex = users.findIndex(u => u.email === email);
    if (userIndex === -1) return;

    if (action === 'add') {
        users[userIndex].balance += amount;
    } else {
        if (users[userIndex].balance < amount) {
            showNotification('User balance insufficient', 'error');
            return;
        }
        users[userIndex].balance -= amount;
    }

    saveData();
    updateAdminDashboard();
    document.getElementById('user-balance-modal').style.display = 'none';
    showNotification('User balance updated successfully');
}

function confirmDeposit(txId) {
    const txIndex = transactions.findIndex(tx => tx.id === txId);
    if (txIndex === -1) return;

    const tx = transactions[txIndex];
    const userIndex = users.findIndex(u => u.email === tx.userEmail);

    if (userIndex !== -1) {
        users[userIndex].balance += tx.amount;
        transactions[txIndex].status = 'Success';

        saveData();
        updateAdminDashboard();
        showNotification('Deposit confirmed successfully');
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
