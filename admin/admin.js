/**
 * Admin Panel JavaScript
 * Handles authentication, data fetching, and UI interactions
 */

// Configuration
const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_BASE = isLocal 
    ? 'http://localhost:3000/api' 
    : 'https://YOUR-BACKEND-URL.railway.app/api'; // TODO: Replace with your Railway/Render URL

// State
const state = {
    token: localStorage.getItem('adminToken'),
    admin: null,
    contacts: [],
    currentContact: null,
    pagination: { page: 1, pages: 1 },
    filters: { status: 'all', search: '' }
};

// DOM Elements
const elements = {
    loginScreen: document.getElementById('login-screen'),
    dashboard: document.getElementById('admin-dashboard'),
    loginForm: document.getElementById('login-form'),
    loginError: document.getElementById('login-error'),
    logoutBtn: document.getElementById('logout-btn'),
    setupContainer: document.getElementById('setup-container'),
    showSetupBtn: document.getElementById('show-setup-btn'),
    showLoginBtn: document.getElementById('show-login-btn'),
    setupFormLogin: document.getElementById('setup-form-login'),
    setupErrorLogin: document.getElementById('setup-error-login'),
    setupSuccessLogin: document.getElementById('setup-success-login'),
    navItems: document.querySelectorAll('.nav-item'),
    views: document.querySelectorAll('.view'),
    pageTitle: document.getElementById('page-title'),
    pageSubtitle: document.getElementById('page-subtitle'),
    adminName: document.getElementById('admin-name'),
    newCount: document.getElementById('new-count'),
    modal: document.getElementById('message-modal'),
    modalBody: document.getElementById('modal-body'),
    modalClose: document.getElementById('modal-close'),
    modalStatus: document.getElementById('modal-status'),
    modalSave: document.getElementById('modal-save'),
    modalDelete: document.getElementById('modal-delete'),
    statusFilter: document.getElementById('status-filter'),
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-btn'),
    passwordForm: document.getElementById('password-form'),
    passwordError: document.getElementById('password-error'),
    setupForm: document.getElementById('setup-form'),
    setupError: document.getElementById('setup-error'),
    setupSuccess: document.getElementById('setup-success')
};

// ============================================
// INITIALIZATION
// ============================================

async function init() {
    if (state.token) {
        const isValid = await verifyToken();
        if (isValid) {
            showDashboard();
            await loadDashboardData();
        } else {
            showLogin();
        }
    } else {
        showLogin();
    }

    initEventListeners();
}

function initEventListeners() {
    // Login form
    elements.loginForm.addEventListener('submit', handleLogin);
    
    // Setup form on login screen
    if (elements.setupFormLogin) {
        elements.setupFormLogin.addEventListener('submit', handleSetupLogin);
    }
    
    // Toggle between login and setup
    if (elements.showSetupBtn) {
        elements.showSetupBtn.addEventListener('click', () => {
            elements.loginScreen.querySelector('.login-container').style.display = 'none';
            elements.setupContainer.style.display = 'block';
        });
    }
    
    if (elements.showLoginBtn) {
        elements.showLoginBtn.addEventListener('click', () => {
            elements.loginScreen.querySelector('.login-container').style.display = 'block';
            elements.setupContainer.style.display = 'none';
        });
    }
    
    // Logout
    elements.logoutBtn.addEventListener('click', handleLogout);
    
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });
    
    // Modal
    elements.modalClose.addEventListener('click', closeModal);
    elements.modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
    elements.modalSave.addEventListener('click', saveContactChanges);
    elements.modalDelete.addEventListener('click', deleteContact);
    
    // Filters
    elements.statusFilter.addEventListener('change', () => {
        state.filters.status = elements.statusFilter.value;
        state.pagination.page = 1;
        loadContacts();
    });
    
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Settings forms
    elements.passwordForm.addEventListener('submit', handlePasswordChange);
    elements.setupForm.addEventListener('submit', handleSetup);
}

// ============================================
// AUTHENTICATION
// ============================================

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    elements.loginError.textContent = '';
    
    try {
        const response = await fetch(`${API_BASE}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }
        
        state.token = data.token;
        state.admin = data.admin;
        localStorage.setItem('adminToken', data.token);
        
        showDashboard();
        await loadDashboardData();
    } catch (err) {
        elements.loginError.textContent = err.message;
    }
}

async function verifyToken() {
    try {
        const response = await fetch(`${API_BASE}/admin/verify`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            state.admin = data.admin;
            return true;
        }
        return false;
    } catch {
        return false;
    }
}

function handleLogout() {
    state.token = null;
    state.admin = null;
    localStorage.removeItem('adminToken');
    showLogin();
}

// ============================================
// VIEW MANAGEMENT
// ============================================

function showLogin() {
    elements.loginScreen.classList.remove('hidden');
    elements.dashboard.classList.add('hidden');
}

function showDashboard() {
    elements.loginScreen.classList.add('hidden');
    elements.dashboard.classList.remove('hidden');
    
    if (state.admin) {
        elements.adminName.textContent = state.admin.username;
    }
}

function switchView(view) {
    // Update nav
    elements.navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.view === view);
    });
    
    // Update views
    elements.views.forEach(v => {
        v.classList.toggle('active', v.id === `${view}-view`);
    });
    
    // Update header
    const titles = {
        dashboard: { title: 'Dashboard', subtitle: 'Overview of your portfolio contacts' },
        contacts: { title: 'Messages', subtitle: 'Manage contact form submissions' },
        settings: { title: 'Settings', subtitle: 'Manage your account settings' }
    };
    
    elements.pageTitle.textContent = titles[view]?.title || 'Dashboard';
    elements.pageSubtitle.textContent = titles[view]?.subtitle || '';
    
    // Load data for specific views
    if (view === 'contacts') {
        loadContacts();
    } else if (view === 'dashboard') {
        loadDashboardData();
    }
}

// ============================================
// DATA FETCHING
// ============================================

async function loadDashboardData() {
    try {
        // Load stats
        const statsResponse = await fetch(`${API_BASE}/admin/stats`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            document.getElementById('stat-total').textContent = stats.total;
            document.getElementById('stat-new').textContent = stats.new;
            document.getElementById('stat-responded').textContent = stats.responded;
            document.getElementById('stat-week').textContent = stats.lastWeek;
            elements.newCount.textContent = stats.new;
        }
        
        // Load recent contacts
        const contactsResponse = await fetch(`${API_BASE}/admin/contacts?limit=5`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (contactsResponse.ok) {
            const data = await contactsResponse.json();
            renderRecentContacts(data.contacts);
        }
    } catch (err) {
        console.error('Failed to load dashboard data:', err);
    }
}

async function loadContacts() {
    try {
        const { status, search } = state.filters;
        const { page } = state.pagination;
        
        let url = `${API_BASE}/admin/contacts?page=${page}&limit=20`;
        if (status !== 'all') url += `&status=${status}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            state.contacts = data.contacts;
            state.pagination = data.pagination;
            renderContactsTable();
            renderPagination();
        }
    } catch (err) {
        console.error('Failed to load contacts:', err);
    }
}

function handleSearch() {
    state.filters.search = elements.searchInput.value;
    state.pagination.page = 1;
    loadContacts();
}

// ============================================
// RENDERING
// ============================================

function renderRecentContacts(contacts) {
    const container = document.getElementById('recent-contacts');
    
    if (contacts.length === 0) {
        container.innerHTML = '<p class="empty-message">No messages yet</p>';
        return;
    }
    
    container.innerHTML = contacts.map(contact => `
        <div class="recent-item" onclick="openContactModal('${contact._id}')">
            <div class="recent-info">
                <div class="recent-header">
                    <span class="recent-name">${escapeHtml(contact.name)}</span>
                    <span class="status-badge ${contact.status}">${contact.status}</span>
                </div>
                <span class="recent-email">${escapeHtml(contact.email)}</span>
                <span class="recent-subject">${escapeHtml(contact.subject || 'No Subject')}</span>
            </div>
            <span class="recent-date">${formatDate(contact.createdAt)}</span>
        </div>
    `).join('');
}

function renderContactsTable() {
    const tbody = document.getElementById('contacts-tbody');
    
    if (state.contacts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">No messages found</td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = state.contacts.map(contact => `
        <tr>
            <td><span class="status-badge ${contact.status}">${contact.status}</span></td>
            <td>${escapeHtml(contact.name)}</td>
            <td>${escapeHtml(contact.email)}</td>
            <td>${escapeHtml(contact.subject || 'No Subject')}</td>
            <td>${formatDate(contact.createdAt)}</td>
            <td>
                <button class="action-btn view" onclick="openContactModal('${contact._id}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderPagination() {
    const container = document.getElementById('pagination');
    const { page, pages } = state.pagination;
    
    if (pages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    html += `<button class="page-btn" ${page === 1 ? 'disabled' : ''} onclick="goToPage(${page - 1})">Prev</button>`;
    
    // Page numbers
    for (let i = 1; i <= pages; i++) {
        if (i === 1 || i === pages || (i >= page - 1 && i <= page + 1)) {
            html += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === page - 2 || i === page + 2) {
            html += '<span class="page-dots">...</span>';
        }
    }
    
    // Next button
    html += `<button class="page-btn" ${page === pages ? 'disabled' : ''} onclick="goToPage(${page + 1})">Next</button>`;
    
    container.innerHTML = html;
}

// ============================================
// MODAL FUNCTIONS
// ============================================

async function openContactModal(id) {
    try {
        const response = await fetch(`${API_BASE}/admin/contacts/${id}`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (response.ok) {
            state.currentContact = await response.json();
            
            elements.modalBody.innerHTML = `
                <div class="contact-detail">
                    <div class="detail-row">
                        <label>Name:</label>
                        <span>${escapeHtml(state.currentContact.name)}</span>
                    </div>
                    <div class="detail-row">
                        <label>Email:</label>
                        <a href="mailto:${escapeHtml(state.currentContact.email)}">${escapeHtml(state.currentContact.email)}</a>
                    </div>
                    <div class="detail-row">
                        <label>Subject:</label>
                        <span>${escapeHtml(state.currentContact.subject || 'No Subject')}</span>
                    </div>
                    <div class="detail-row">
                        <label>Date:</label>
                        <span>${formatDateFull(state.currentContact.createdAt)}</span>
                    </div>
                    <div class="detail-row full">
                        <label>Message:</label>
                        <div class="message-content">${escapeHtml(state.currentContact.message)}</div>
                    </div>
                    <div class="detail-row full">
                        <label>Notes:</label>
                        <textarea id="contact-notes" class="notes-input" placeholder="Add notes...">${escapeHtml(state.currentContact.notes || '')}</textarea>
                    </div>
                </div>
            `;
            
            elements.modalStatus.value = state.currentContact.status;
            elements.modal.classList.remove('hidden');
            
            // Mark as read if new
            if (state.currentContact.status === 'new') {
                await updateContactStatus(id, 'read');
            }
        }
    } catch (err) {
        console.error('Failed to load contact:', err);
    }
}

function closeModal() {
    elements.modal.classList.add('hidden');
    state.currentContact = null;
}

async function saveContactChanges() {
    if (!state.currentContact) return;
    
    const status = elements.modalStatus.value;
    const notes = document.getElementById('contact-notes').value;
    
    try {
        const response = await fetch(`${API_BASE}/admin/contacts/${state.currentContact._id}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${state.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status, notes })
        });
        
        if (response.ok) {
            closeModal();
            loadContacts();
            loadDashboardData();
        }
    } catch (err) {
        console.error('Failed to save changes:', err);
    }
}

async function deleteContact() {
    if (!state.currentContact) return;
    
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/admin/contacts/${state.currentContact._id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        
        if (response.ok) {
            closeModal();
            loadContacts();
            loadDashboardData();
        }
    } catch (err) {
        console.error('Failed to delete contact:', err);
    }
}

async function updateContactStatus(id, status) {
    try {
        await fetch(`${API_BASE}/admin/contacts/${id}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${state.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        loadDashboardData();
    } catch (err) {
        console.error('Failed to update status:', err);
    }
}

// ============================================
// SETTINGS FORMS
// ============================================

async function handlePasswordChange(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    elements.passwordError.textContent = '';
    
    if (newPassword !== confirmPassword) {
        elements.passwordError.textContent = 'New passwords do not match';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/admin/password`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${state.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error);
        }
        
        alert('Password changed successfully');
        elements.passwordForm.reset();
    } catch (err) {
        elements.passwordError.textContent = err.message;
    }
}

async function handleSetup(e) {
    e.preventDefault();
    
    const username = document.getElementById('setup-username').value;
    const email = document.getElementById('setup-email').value;
    const password = document.getElementById('setup-password').value;
    
    elements.setupError.textContent = '';
    elements.setupSuccess.textContent = '';
    
    try {
        const response = await fetch(`${API_BASE}/setup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error);
        }
        
        elements.setupSuccess.textContent = data.message;
        elements.setupForm.reset();
    } catch (err) {
        elements.setupError.textContent = err.message;
    }
}

async function handleSetupLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('setup-username-login').value;
    const email = document.getElementById('setup-email-login').value;
    const password = document.getElementById('setup-password-login').value;
    
    elements.setupErrorLogin.textContent = '';
    elements.setupSuccessLogin.textContent = '';
    elements.setupSuccessLogin.style.display = 'none';
    
    try {
        const response = await fetch(`${API_BASE}/setup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error);
        }
        
        elements.setupSuccessLogin.textContent = data.message + ' Redirecting to login...';
        elements.setupSuccessLogin.style.display = 'block';
        elements.setupFormLogin.reset();
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
            elements.loginScreen.querySelector('.login-container').style.display = 'block';
            elements.setupContainer.style.display = 'none';
            elements.setupSuccessLogin.style.display = 'none';
        }, 2000);
    } catch (err) {
        elements.setupErrorLogin.textContent = err.message;
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function goToPage(page) {
    state.pagination.page = page;
    loadContacts();
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 86400000) { // Less than 24 hours
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diff < 604800000) { // Less than 7 days
        return date.toLocaleDateString([], { weekday: 'short' });
    } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
}

function formatDateFull(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString([], {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', init);

// Make functions global for onclick handlers
window.openContactModal = openContactModal;
window.goToPage = goToPage;
