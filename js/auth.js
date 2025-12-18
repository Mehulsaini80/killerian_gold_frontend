// Authentication and User Profile Management

// Check authentication status
function checkAuth() {
    const session = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    return session ? JSON.parse(session) : null;
}

// Get current user
function getCurrentUser() {
    return checkAuth();
}

// Logout function
function logout() {
    localStorage.removeItem('userSession');
    sessionStorage.removeItem('userSession');
    window.location.href = 'index.html';
}

// Update navbar based on authentication status
function updateNavbar() {
    const user = getCurrentUser();
    const navMenu = document.getElementById('nav-menu');
    
    if (user) {
        // User is logged in - show profile dropdown
        const loginItem = document.querySelector('.nav-login-item');
        if (loginItem) loginItem.remove();
        
        // Check if profile already exists
        if (!document.querySelector('.nav-profile-item')) {
            const profileItem = document.createElement('li');
            profileItem.className = 'nav-item nav-profile-item';
            profileItem.innerHTML = `
                <div class="profile-dropdown">
                    <button class="profile-btn" id="profile-btn">
                        <span class="profile-avatar">${user.name.charAt(0).toUpperCase()}</span>
                        <span class="profile-name">${user.name.split(' ')[0]}</span>
                        <span class="profile-arrow">▼</span>
                    </button>
                    <div class="profile-menu" id="profile-menu">
                        <div class="profile-menu-header">
                            <div class="profile-menu-avatar">${user.name.charAt(0).toUpperCase()}</div>
                            <div class="profile-menu-info">
                                <p class="profile-menu-name">${user.name}</p>
                                <p class="profile-menu-email">${user.email}</p>
                            </div>
                        </div>
                        <div class="profile-menu-divider"></div>
                        <a href="#" class="profile-menu-item" onclick="viewOrders(event)">
                            <span>📦</span> My Orders
                        </a>
                        <a href="#" class="profile-menu-item" onclick="viewWishlist(event)">
                            <span>❤️</span> Wishlist
                        </a>
                        <a href="#" class="profile-menu-item" onclick="viewProfile(event)">
                            <span>👤</span> Profile Settings
                        </a>
                        <div class="profile-menu-divider"></div>
                        <a href="#" class="profile-menu-item logout-item" onclick="logout()">
                            <span>🚪</span> Logout
                        </a>
                    </div>
                </div>
            `;
            
            // Insert before cart icon
            const cartItem = document.querySelector('.nav-item:has(.cart-icon)');
            navMenu.insertBefore(profileItem, cartItem);
            
            // Add profile dropdown toggle event
            setTimeout(() => {
                initializeProfileDropdown();
            }, 100);
        }
    } else {
        // User is not logged in - show login button
        const profileItem = document.querySelector('.nav-profile-item');
        if (profileItem) profileItem.remove();
        
        // Check if login button already exists
        if (!document.querySelector('.nav-login-item')) {
            const loginItem = document.createElement('li');
            loginItem.className = 'nav-item nav-login-item';
            loginItem.innerHTML = `
                <a href="login.html" class="nav-link login-btn-nav">
                    <span>👤</span> Login
                </a>
            `;
            
            // Insert before cart icon
            const cartItem = document.querySelector('.nav-item:has(.cart-icon)');
            navMenu.insertBefore(loginItem, cartItem);
        }
    }
}

// Initialize profile dropdown functionality
function initializeProfileDropdown() {
    const profileBtn = document.getElementById('profile-btn');
    const profileMenu = document.getElementById('profile-menu');
    
    if (profileBtn && profileMenu) {
        profileBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            profileMenu.classList.toggle('active');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.profile-dropdown')) {
                profileMenu.classList.remove('active');
            }
        });
    }
}

// Profile menu actions
function viewOrders(e) {
    e.preventDefault();
    alert('My Orders page - To be implemented');
}

function viewWishlist(e) {
    e.preventDefault();
    alert('Wishlist page - To be implemented');
}

function viewProfile(e) {
    e.preventDefault();
    alert('Profile Settings page - To be implemented');
}

// Check authentication on protected pages
function requireAuth() {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
    }
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', function() {
    updateNavbar();
});