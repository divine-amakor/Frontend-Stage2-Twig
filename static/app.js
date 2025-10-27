// App state
let currentUser = null;
let tickets = {};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    showPage('landing');
    
    // Form handlers
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
    document.getElementById('ticket-form').addEventListener('submit', handleCreateTicket);
});

// Authentication
function checkAuth() {
    const token = localStorage.getItem('ticketapp_session');
    const users = JSON.parse(localStorage.getItem('ticketapp_users') || '{"admin@test.com":"password"}');
    
    if (token) {
        const email = localStorage.getItem('ticketapp_user');
        if (email && users[email]) {
            currentUser = email;
            updateNav(true);
            loadTickets();
            return;
        }
    }
    
    currentUser = null;
    updateNav(false);
}

function updateNav(isAuth) {
    document.getElementById('dashboard-link').style.display = isAuth ? 'block' : 'none';
    document.getElementById('tickets-link').style.display = isAuth ? 'block' : 'none';
    document.getElementById('login-link').style.display = isAuth ? 'none' : 'block';
    document.getElementById('logout-btn').style.display = isAuth ? 'block' : 'none';
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const users = JSON.parse(localStorage.getItem('ticketapp_users') || '{"admin@test.com":"password"}');
    
    if (users[email] && users[email] === password) {
        const token = 'ticketapp_token_' + Date.now();
        localStorage.setItem('ticketapp_session', token);
        localStorage.setItem('ticketapp_user', email);
        currentUser = email;
        updateNav(true);
        loadTickets();
        showToast('Login successful!', 'success');
        showPage('dashboard');
    } else {
        showToast('Invalid credentials', 'error');
    }
}

function handleSignup(e) {
    e.preventDefault();
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    const users = JSON.parse(localStorage.getItem('ticketapp_users') || '{"admin@test.com":"password"}');
    users[email] = password;
    localStorage.setItem('ticketapp_users', JSON.stringify(users));
    
    const token = 'ticketapp_token_' + Date.now();
    localStorage.setItem('ticketapp_session', token);
    localStorage.setItem('ticketapp_user', email);
    currentUser = email;
    updateNav(true);
    loadTickets();
    showToast('Account created successfully!', 'success');
    showPage('dashboard');
}

function logout() {
    localStorage.removeItem('ticketapp_session');
    localStorage.removeItem('ticketapp_user');
    currentUser = null;
    updateNav(false);
    showPage('landing');
    showToast('Logged out successfully', 'success');
}

// Tickets
function loadTickets() {
    if (!currentUser) return;
    
    const allTickets = JSON.parse(localStorage.getItem('ticketapp_tickets') || '{}');
    tickets = allTickets[currentUser] || [];
    updateStats();
    renderTickets();
}

function saveTickets() {
    if (!currentUser) return;
    
    const allTickets = JSON.parse(localStorage.getItem('ticketapp_tickets') || '{}');
    allTickets[currentUser] = tickets;
    localStorage.setItem('ticketapp_tickets', JSON.stringify(allTickets));
}

function handleCreateTicket(e) {
    e.preventDefault();
    
    const title = document.getElementById('ticket-title').value.trim();
    const status = document.getElementById('ticket-status').value;
    const description = document.getElementById('ticket-description').value.trim();
    
    if (!title) {
        showToast('Title is required', 'error');
        return;
    }
    
    const ticket = {
        id: Date.now().toString(),
        title,
        status,
        description,
        created_at: new Date().toLocaleString(),
        user: currentUser
    };
    
    tickets.push(ticket);
    saveTickets();
    updateStats();
    renderTickets();
    
    // Reset form
    document.getElementById('ticket-form').reset();
    showToast('Ticket created successfully!', 'success');
}

function deleteTicket(id) {
    if (confirm('Are you sure you want to delete this ticket?')) {
        tickets = tickets.filter(t => t.id !== id);
        saveTickets();
        updateStats();
        renderTickets();
        showToast('Ticket deleted successfully!', 'success');
    }
}

function updateStats() {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'open').length;
    const resolved = tickets.filter(t => t.status === 'closed').length;
    
    document.getElementById('total-tickets').textContent = total;
    document.getElementById('open-tickets').textContent = open;
    document.getElementById('resolved-tickets').textContent = resolved;
    document.getElementById('ticket-count').textContent = total;
}

function renderTickets() {
    const container = document.getElementById('tickets-list');
    
    if (tickets.length === 0) {
        container.innerHTML = '<div class="card" style="text-align: center; padding: 60px;"><p style="color: #6b7280;">No tickets found. Create your first ticket above!</p></div>';
        return;
    }
    
    container.innerHTML = tickets.map(ticket => `
        <div class="card ticket-card status-${ticket.status}">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 16px;">
                <div style="flex: 1;">
                    <h4 style="margin-bottom: 8px;">${ticket.title}</h4>
                    <span class="status-badge ${ticket.status}">${ticket.status.replace('_', ' ')}</span>
                </div>
                <div style="display: flex; gap: 8px;">
                    <button onclick="deleteTicket('${ticket.id}')" class="btn" style="background: #ef4444; color: white; padding: 6px 12px; font-size: 12px;">Delete</button>
                </div>
            </div>
            ${ticket.description ? `<p style="color: #6b7280; margin-bottom: 12px;">${ticket.description}</p>` : ''}
            <div style="font-size: 14px; color: #9ca3af;">Created: ${ticket.created_at}</div>
        </div>
    `).join('');
}

// Page navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });
    
    // Show requested page
    const page = document.getElementById(pageId + '-page');
    if (page) {
        page.style.display = 'block';
        
        // Update stats if showing dashboard
        if (pageId === 'dashboard' && currentUser) {
            updateStats();
        }
        
        // Load tickets if showing tickets page
        if (pageId === 'tickets' && currentUser) {
            loadTickets();
        }
    }
    
    // Redirect to login if trying to access protected pages without auth
    if ((pageId === 'dashboard' || pageId === 'tickets') && !currentUser) {
        showPage('login');
        showToast('Please login to access this page', 'error');
    }
}

// Toast notifications
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}