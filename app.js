// HabitPro - Premium Hybrid Design (v5 + v7)
// State Management (in-memory)
let habits = [];
let currentFilter = 'all';
let currentTab = 'profile';
let isLoggedIn = false;
let habitToDelete = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Ensure Add Habit FAB is hidden on initial load
    const addHabitFab = document.getElementById('addHabitFab');
    if (addHabitFab) {
        addHabitFab.classList.add('hidden');
    }
    
    // Ensure body doesn't have logged-in class initially
    document.body.classList.remove('logged-in');
    
    initAuth();
});

function initAuth() {
    const authForm = document.getElementById('authForm');
    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        login();
    });
}

function validateLogin(email, password) {
    // Normalize email for comparison
    const normalizedEmail = email.toLowerCase().trim();
    
    // Demo account - multiple email formats accepted
    if (normalizedEmail === 'demo' && password === 'Demo@123') {
        return true;
    }
    
    if (normalizedEmail === 'demo@example.com' && password === 'Demo@123') {
        return true;
    }
    
    if (normalizedEmail === 'demo@habittracker.com' && password === 'Demo@123') {
        return true;
    }
    
    // Other valid accounts can be added here
    return false;
}

function login() {
    // Get input values
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    if (!emailInput || !passwordInput) {
        showToast('❌', 'Login form not found');
        return;
    }
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Validate not empty
    if (!email || !password) {
        showToast('⚠️', 'Please enter email and password');
        return;
    }
    
    // Validate credentials
    if (!validateLogin(email, password)) {
        showToast('❌', 'Invalid credentials. Try: demo / Demo@123');
        return;
    }
    
    // Login successful
    isLoggedIn = true;
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    
    // Add logged-in class to body for FAB visibility
    document.body.classList.add('logged-in');
    
    // Show Add Habit FAB after login
    const addHabitFab = document.getElementById('addHabitFab');
    if (addHabitFab) {
        addHabitFab.classList.remove('hidden');
    }
    
    // Clear form
    emailInput.value = '';
    passwordInput.value = '';
    
    initApp();
    showToast('✨', 'Welcome to HabitPro!');
}

function logout() {
    isLoggedIn = false;
    
    // Remove logged-in class from body
    document.body.classList.remove('logged-in');
    
    // Hide Add Habit FAB on logout
    const addHabitFab = document.getElementById('addHabitFab');
    if (addHabitFab) {
        addHabitFab.classList.add('hidden');
    }
    
    // Close Add Habit Modal if open
    const addHabitModal = document.getElementById('addHabitModalOverlay');
    if (addHabitModal && addHabitModal.style.display === 'flex') {
        closeAddHabitModal();
    }
    
    document.getElementById('mainApp').classList.add('hidden');
    document.getElementById('authScreen').classList.remove('hidden');
    closeDropdown();
    showToast('👋', 'Logged out successfully');
}

function initApp() {
    loadDefaultHabits();
    renderHabits();
    updateStats();
    initProfileDropdown();
    initAI();
}

// Default Habits (18 total)
function loadDefaultHabits() {
    habits = [
        // Fitness (4)
        { id: 1, name: 'Morning Workout', emoji: '🏋️', category: 'Fitness', streak: 0, completed: false, color: '#ff6b6b' },
        { id: 2, name: 'Evening Run', emoji: '🏃', category: 'Fitness', streak: 0, completed: false, color: '#ff6b6b' },
        { id: 3, name: 'Yoga Practice', emoji: '🧘‍♀️', category: 'Fitness', streak: 0, completed: false, color: '#ff6b6b' },
        { id: 4, name: 'Drink Water', emoji: '💧', category: 'Fitness', streak: 0, completed: false, color: '#ff6b6b' },
        
        // Learning (4)
        { id: 5, name: 'Read 30 Pages', emoji: '📚', category: 'Learning', streak: 0, completed: false, color: '#0099ff' },
        { id: 6, name: 'Learn New Skill', emoji: '🎓', category: 'Learning', streak: 0, completed: false, color: '#0099ff' },
        { id: 7, name: 'Practice Language', emoji: '🗣️', category: 'Learning', streak: 0, completed: false, color: '#0099ff' },
        { id: 8, name: 'Watch Tutorial', emoji: '🎥', category: 'Learning', streak: 0, completed: false, color: '#0099ff' },
        
        // Wellness (3)
        { id: 9, name: 'Meditation', emoji: '🧘', category: 'Wellness', streak: 0, completed: false, color: '#00ff88' },
        { id: 10, name: 'Gratitude Journal', emoji: '📝', category: 'Wellness', streak: 0, completed: false, color: '#00ff88' },
        { id: 11, name: 'Sleep Early', emoji: '😴', category: 'Wellness', streak: 0, completed: false, color: '#00ff88' },
        
        // Work (4)
        { id: 12, name: 'Deep Work Session', emoji: '💼', category: 'Work', streak: 0, completed: false, color: '#ff006e' },
        { id: 13, name: 'Review Goals', emoji: '🎯', category: 'Work', streak: 0, completed: false, color: '#ff006e' },
        { id: 14, name: 'Team Check-in', emoji: '👥', category: 'Work', streak: 0, completed: false, color: '#ff006e' },
        { id: 15, name: 'Clear Inbox', emoji: '📧', category: 'Work', streak: 0, completed: false, color: '#ff006e' },
        
        // Lifestyle (3)
        { id: 16, name: 'Cook Healthy Meal', emoji: '🥗', category: 'Lifestyle', streak: 0, completed: false, color: '#d4af37' },
        { id: 17, name: 'Call Family', emoji: '📞', category: 'Lifestyle', streak: 0, completed: false, color: '#d4af37' },
        { id: 18, name: 'Evening Walk', emoji: '🚶', category: 'Lifestyle', streak: 0, completed: false, color: '#d4af37' }
    ];
}

// Render Habits
function renderHabits(animationNewType, animationNewId) {
    const grid = document.getElementById('habitsGrid');
    let filteredHabits = habits;
    
    if (currentFilter !== 'all') {
        filteredHabits = habits.filter(h => h.category === currentFilter);
    }
    
    if (filteredHabits.length === 0) {
        const emptyMessage = currentFilter === 'all' 
            ? 'You have no habits yet. Create one to get started!'
            : `No habits found in the ${currentFilter} category.`;
        
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🌟</div>
                <h3 class="empty-state-title">No habits ${currentFilter === 'all' ? 'yet' : 'found'}</h3>
                <p class="empty-state-message">${emptyMessage}</p>
                <button class="btn btn-primary" onclick="openAddHabitModal()">+ Add New Habit</button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filteredHabits.map(habit => {
        let newClass = '';
        if(animationNewType === 'new' && animationNewId===habit.id)
            newClass = ' new-appear';
        return `
        <div class="habit-card${newClass}" data-id="${habit.id}" onmouseenter="tiltCard(this, event)" onmousemove="tiltCard(this, event)" onmouseleave="resetCard(this)">
            <button class="habit-delete-btn" onclick="showDeleteModal(${habit.id})" title="Delete habit">
                🗑️
            </button>
            <span class="habit-emoji">${habit.emoji}</span>
            <h3 class="habit-name">${habit.name}</h3>
            <span class="habit-category category-${habit.category.toLowerCase()}">${habit.category}</span>
            <div class="habit-stats">
                <div class="habit-stat">
                    <div class="habit-stat-value" style="color: ${habit.color}">${habit.streak}</div>
                    <div class="habit-stat-label">Streak</div>
                </div>
                <div class="habit-stat">
                    <div class="habit-stat-value" style="color: var(--color-cyan)">0</div>
                    <div class="habit-stat-label">This Week</div>
                </div>
            </div>
            <button class="habit-checkbox ${habit.completed ? 'checked' : ''}" onclick="toggleHabit(${habit.id})">
                ${habit.completed ? '✓ Completed' : 'Mark Complete'}
            </button>
        </div>
        `;
    }).join('');
    if(animationNewType==='new' && animationNewId) {
        // Remove 'new-appear' class after highlight duration
        setTimeout(()=>{
            const cardNew = document.querySelector(`.habit-card[data-id='${animationNewId}']`);
            if(cardNew) cardNew.classList.remove('new-appear');
        }, 1800);
    }

}

// 3D Card Tilt Effect (v5 Modern)
function tiltCard(card, event) {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 15;
    const rotateY = (centerX - x) / 15;
    
    card.style.transform = `translateY(-4px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
}

function resetCard(card) {
    card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
}

// Toggle Habit
function toggleHabit(id) {
    const habit = habits.find(h => h.id === id);
    if (habit) {
        habit.completed = !habit.completed;
        if (habit.completed) {
            habit.streak++;
            showToast('✅', `${habit.name} completed!`);
        } else {
            habit.streak = Math.max(0, habit.streak - 1);
        }
        renderHabits();
        updateStats();
    }
}

// Update Stats
function updateStats() {
    const completed = habits.filter(h => h.completed).length;
    const total = habits.length;
    const maxStreak = Math.max(...habits.map(h => h.streak), 0);
    
    document.getElementById('totalHabits').textContent = total;
    document.getElementById('completedToday').textContent = completed;
    document.getElementById('currentStreak').textContent = maxStreak;
    
    // Update progress ring
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('progressPercent').textContent = percent + '%';
    
    const circle = document.getElementById('progressCircle');
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

// Filters
function filterCategory(category) {
    currentFilter = category;
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderHabits();
}

function filterStatus(status) {
    if (status === 'completed') {
        const completed = habits.filter(h => h.completed);
        const grid = document.getElementById('habitsGrid');
        grid.innerHTML = completed.map(habit => `
            <div class="habit-card">
                <span class="habit-emoji">${habit.emoji}</span>
                <h3 class="habit-name">${habit.name}</h3>
                <span class="habit-category category-${habit.category.toLowerCase()}">${habit.category}</span>
                <div class="habit-checkbox checked">✓ Completed</div>
            </div>
        `).join('');
    } else {
        renderHabits();
    }
}

// Profile Dropdown
function initProfileDropdown() {
    const avatar = document.getElementById('headerAvatar');
    const dropdown = document.getElementById('profileDropdown');
    
    avatar.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && !avatar.contains(e.target)) {
            dropdown.classList.remove('active');
        }
    });
}

function closeDropdown() {
    document.getElementById('profileDropdown').classList.remove('active');
}

// Settings Modal
function openSettings(tab) {
    closeDropdown();
    currentTab = tab;
    document.getElementById('modalOverlay').classList.add('active');
    switchTab(tab);
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

function switchTab(tab) {
    currentTab = tab;
    const tabs = document.querySelectorAll('.modal-tab');
    tabs.forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    renderModalContent(tab);
}

function renderModalContent(tab) {
    const content = document.getElementById('modalContent');
    
    if (tab === 'profile') {
        content.innerHTML = `
            <div class="settings-section">
                <h3 class="settings-section-title">Edit Profile</h3>
                <div class="form-group">
                    <label class="form-label">Username</label>
                    <input type="text" class="form-input" value="HabitPro User" id="username">
                </div>
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-input" value="user@habitpro.com" id="email">
                </div>
                <button class="btn btn-primary" onclick="saveProfile()">Save Changes</button>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Change Password</h3>
                <div class="form-group">
                    <label class="form-label">Current Password</label>
                    <input type="password" class="form-input">
                </div>
                <div class="form-group">
                    <label class="form-label">New Password</label>
                    <input type="password" class="form-input">
                </div>
                <button class="btn btn-primary" onclick="changePassword()">Update Password</button>
            </div>
        `;
    } else if (tab === 'preferences') {
        content.innerHTML = `
            <div class="settings-section">
                <h3 class="settings-section-title">Notifications</h3>
                <div class="toggle-row">
                    <span>Enable Notifications</span>
                    <label class="switch"><input type="checkbox" checked><span class="slider"></span></label>
                </div>
                <div class="toggle-row">
                    <span>Email Reminders</span>
                    <label class="switch"><input type="checkbox"><span class="slider"></span></label>
                </div>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Daily Reminder</h3>
                <div class="form-group">
                    <label class="form-label">Reminder Time</label>
                    <input type="time" class="form-input" value="09:00">
                </div>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Language</h3>
                <div class="form-group">
                    <select class="form-input">
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                    </select>
                </div>
            </div>
        `;
    } else if (tab === 'privacy') {
        content.innerHTML = `
            <div class="settings-section">
                <h3 class="settings-section-title">Export Data</h3>
                <button class="btn btn-primary" onclick="exportJSON()">📥 Download JSON</button>
                <button class="btn btn-primary" onclick="exportCSV()">📥 Download CSV</button>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Import Data</h3>
                <input type="file" id="importFile" accept=".json,.csv" style="display:none">
                <button class="btn btn-primary" onclick="document.getElementById('importFile').click()">Choose File</button>
                <button class="btn btn-primary" onclick="importData()">Import</button>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Storage</h3>
                <p style="color: var(--text-secondary);">Using in-memory storage for this session</p>
            </div>
        `;
    } else if (tab === 'about') {
        content.innerHTML = `
            <div class="settings-section">
                <h3 class="settings-section-title">App Information</h3>
                <p><strong>Version:</strong> 1.0.0</p>
                <p><strong>Release:</strong> November 2025</p>
                <p><strong>Design:</strong> Hybrid v5+v7 Premium</p>
            </div>
            <div class="settings-section">
                <h3 class="settings-section-title">Features</h3>
                <p>✅ 18 Pre-loaded Habits</p>
                <p>✅ Gamification System</p>
                <p>✅ Advanced Analytics</p>
                <p>✅ AI Assistant</p>
                <p>✅ Data Export/Import</p>
            </div>
        `;
    }
}


// Profile Actions
function saveProfile() {
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    document.querySelector('.dropdown-username').textContent = username;
    document.querySelector('.dropdown-email').textContent = email;
    showToast('✅', 'Profile updated!');
}

function changePassword() {
    showToast('✅', 'Password changed successfully!');
}

// Data Management
function exportJSON() {
    const data = {
        habits: habits,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habitpro-backup-' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    showToast('📥', 'Data exported as JSON');
}

function exportCSV() {
    const csv = 'Name,Emoji,Category,Streak,Completed\n' + 
        habits.map(h => `${h.name},${h.emoji},${h.category},${h.streak},${h.completed}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habitpro-' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    showToast('📥', 'Data exported as CSV');
}

function importData() {
    const file = document.getElementById('importFile').files[0];
    if (!file) {
        showToast('⚠️', 'Please select a file first');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.habits) {
                habits = data.habits;
                renderHabits();
                updateStats();
                showToast('✅', 'Data imported successfully!');
            }
        } catch (err) {
            showToast('❌', 'Invalid file format');
        }
    };
    reader.readAsText(file);
}

// Add Habit FAB & Modal (Enhanced)
function addHabit() { openAddHabitModal(); }
// FAB triggers modal
document.addEventListener('DOMContentLoaded', function() {
    const fab = document.getElementById('addHabitFab');
    if (fab) {
        fab.addEventListener('click', openAddHabitModal);
        fab.addEventListener('keydown', function(e){
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openAddHabitModal();
            }
        });
        fab.addEventListener('mouseenter', function(){
            const tooltip = fab.getAttribute('title');
            fab.setAttribute('data-tooltip', tooltip);
        });
    }
});
// Modal controls
const addHabitModalOverlay = document.getElementById('addHabitModalOverlay');
const addHabitFormFields = document.getElementById('addHabitFormFields');
const addHabitForm = document.getElementById('addHabitForm');
const addHabitCancel = document.getElementById('addHabitCancel');
const addHabitSubmit = document.getElementById('addHabitSubmit');

// Show modal
function openAddHabitModal() {
    if (!addHabitModalOverlay) return;
    addHabitModalOverlay.style.display = 'flex';
    document.body.style.overflow = "hidden";
    renderAddHabitFields();
    focusFirstField();
    setTimeout(() => {
        // Animate fields stagger-in
        const groups = addHabitFormFields.querySelectorAll('.add-habit-form-group');
        groups.forEach((g, i) => {
            setTimeout(() => g.classList.add('visible'), 65 + i * 95);
        });
    }, 60);
    // Set up tab navigation
    setupTabNavigation();
}

function setupTabNavigation() {
    const formElements = addHabitForm.querySelectorAll('input, select, button:not([type="button"])');
    formElements.forEach((el, idx) => {
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const next = formElements[idx + 1];
                const prev = formElements[idx - 1];
                
                if (e.shiftKey && prev) {
                    e.preventDefault();
                    prev.focus();
                } else if (!e.shiftKey && next) {
                    e.preventDefault();
                    next.focus();
                }
            }
        });
    });
}
// Close modal
function closeAddHabitModal() {
    if (!addHabitModalOverlay) return;
    addHabitModalOverlay.style.display = 'none';
    document.body.style.overflow = "auto";
    addHabitForm.reset && addHabitForm.reset();
    addHabitFormFields.innerHTML = '';
}
addHabitCancel && addHabitCancel.addEventListener('click', closeAddHabitModal);
addHabitModalOverlay && addHabitModalOverlay.addEventListener('mousedown', (e) => {
    if (e.target === addHabitModalOverlay) closeAddHabitModal();
});
document.addEventListener('keydown', function(e){
    if(addHabitModalOverlay && addHabitModalOverlay.style.display === 'flex' && e.key === 'Escape') closeAddHabitModal();
});
// Add Habit Options & Form Rendering (fields controlled by JS)
const ADD_HABIT_CATEGORIES = [
    { value: "Fitness", label: "🏋️ Fitness", emoji: "🏋️" },
    { value: "Learning", label: "📚 Learning", emoji: "📚" },
    { value: "Wellness", label: "🧘 Wellness", emoji: "🧘" },
    { value: "Work", label: "💼 Work", emoji: "💼" },
    { value: "Lifestyle", label: "🌟 Lifestyle", emoji: "🌟" }
];
const ADD_HABIT_EMOJIS = ["🏃", "🧘", "📚", "💻", "🎓", "🏋️", "💧", "📖", "✍️", "🎯"];
const ADD_HABIT_COLORS = [
    { label: "Coral", value: "#ff6b6b", emoji: "🔴" },
    { label: "Blue", value: "#0099ff", emoji: "🔵" },
    { label: "Emerald", value: "#00ff88", emoji: "🟢" },
    { label: "Magenta", value: "#ff006e", emoji: "🟣" },
    { label: "Gold", value: "#d4af37", emoji: "🟡" },
];
const DEFAULT_NEW_HABIT = {
    habitName: '',
    category: 'Wellness',
    emoji: '🧘',
    reminderTime: '',
    color: '#00d4ff',
};
let newHabitFormState = {...DEFAULT_NEW_HABIT};
let newHabitTouched = {};
let newHabitLoading = false;

function renderAddHabitFields() {
    // Each group (with error message block)
    function errorMsg(key){
        return `<div class="add-habit-form-error" id="addHabitError_${key}"></div>`;
    }
    addHabitFormFields.innerHTML = `
        <div class="add-habit-form-group" style="animation-delay:60ms" data-field="habitName">
            <label class="add-habit-form-label" for="addHabitName">Habit Name</label>
            <input class="add-habit-form-input" id="addHabitName" type="text" placeholder="e.g., Morning Run" required maxlength="50" autocomplete="off" />
            ${errorMsg('habitName')}
        </div>
        <div class="add-habit-form-group" data-field="category">
            <label class="add-habit-form-label" for="addHabitCategory">Category</label>
            <select class="add-habit-form-select" id="addHabitCategory" required>
                ${ADD_HABIT_CATEGORIES.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('')}
            </select>
            ${errorMsg('category')}
        </div>
        <div class="add-habit-form-group" data-field="emoji">
            <label class="add-habit-form-label">Choose Emoji <span style="color:var(--text-tertiary);font-weight:400;font-size:0.94em;">(optional)</span></label>
            <div class="add-habit-emoji-row" id="addHabitEmojiRow">
                ${ADD_HABIT_EMOJIS.map(e=>`<button type="button" class="add-habit-emoji-btn" tabindex="0">${e}</button>`).join('')}
            </div>
            <div class="add-habit-emoji-field">
                <span class="add-habit-emoji-preview" id="addHabitEmojiPreview">${DEFAULT_NEW_HABIT.emoji}</span>
                <input class="add-habit-form-emoji-input" id="addHabitCustomEmoji" type="text" maxlength="2" inputmode="text" pattern=".*" placeholder="✦" />
            </div>
            ${errorMsg('emoji')}
        </div>
        <div class="add-habit-form-group" data-field="reminderTime">
            <label class="add-habit-form-label" for="addHabitReminderTime">Daily Reminder Time <span style="color:var(--text-tertiary);font-weight:400;font-size:0.94em;">(Optional)</span></label>
            <input class="add-habit-form-time" id="addHabitReminderTime" type="time" min="00:00" max="23:59" placeholder="09:00" autocomplete="off" />
            <div style="font-size:0.90em;color:var(--text-secondary);margin-top:3px;">Get reminded at this time</div>
            ${errorMsg('reminderTime')}
        </div>
        <div class="add-habit-form-group" data-field="color">
            <label class="add-habit-form-label">Habit Color <span style="color:var(--text-tertiary);font-weight:400;font-size:0.94em;">(optional)</span></label>
            <div class="add-habit-color-row" id="addHabitColorRow">
                ${ADD_HABIT_COLORS.map(c=>`<button type="button" class="add-habit-color-btn" style="background:${c.value};" aria-label="${c.label}">${c.emoji}</button>`).join('')}
            </div>
            <span class="add-habit-color-preview" id="addHabitColorPreview" style="background: ${DEFAULT_NEW_HABIT.color};"></span>
            ${errorMsg('color')}
        </div>
    `;
    // Reconnect listeners and set state
    setAddHabitFieldEvents();
    // Restore state if coming back
    updateAddHabitFields();
}
function setAddHabitFieldEvents() {
    // Name
    const nameInput = document.getElementById('addHabitName');
    nameInput.value = newHabitFormState.habitName;
    nameInput.addEventListener('input', e => {
        newHabitFormState.habitName = e.target.value;
        newHabitTouched.habitName = true;
        const valid = validateAddHabitForm();
        
        // Visual validation feedback
        const name = (newHabitFormState.habitName || '').trim();
        if (name.length >= 3 && name.length <= 50) {
            nameInput.classList.remove('invalid');
            nameInput.classList.add('valid');
        } else if (name.length > 0) {
            nameInput.classList.remove('valid');
            nameInput.classList.add('invalid');
        } else {
            nameInput.classList.remove('valid', 'invalid');
        }
    });
    // Category
    const catSel = document.getElementById('addHabitCategory');
    catSel.value = newHabitFormState.category;
    catSel.addEventListener('change', e => {
        newHabitFormState.category = e.target.value;
        newHabitTouched.category = true;
        validateAddHabitForm();
    });
    // Emoji presets
    const emojiBtns = document.querySelectorAll('.add-habit-emoji-btn');
    emojiBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            emojiBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            newHabitFormState.emoji = btn.textContent;
            document.getElementById('addHabitEmojiPreview').textContent = btn.textContent;
            document.getElementById('addHabitCustomEmoji').value = '';
            newHabitTouched.emoji = true;
            validateAddHabitForm();
        });
    });
    // Emoji text input
    const emojiInput = document.getElementById('addHabitCustomEmoji');
    emojiInput.value = '';
    emojiInput.addEventListener('input', e => {
        let val = e.target.value;
        if (val.length > 2) val = val.slice(0,2);
        if(val.match(/^\s*$/)) val = '';
        if(val && /\p{Emoji}/u.test(val)) {
            newHabitFormState.emoji = val;
            document.getElementById('addHabitEmojiPreview').textContent = val;
        } else if(!val) {
            newHabitFormState.emoji = DEFAULT_NEW_HABIT.emoji;
            document.getElementById('addHabitEmojiPreview').textContent = DEFAULT_NEW_HABIT.emoji;
        }
        // Deselect all emoji buttons if custom input used
        document.querySelectorAll('.add-habit-emoji-btn').forEach(b=>b.classList.remove('selected'));
        newHabitTouched.emoji = true;
        validateAddHabitForm();
    });
    // Reminder Time
    const timeInput = document.getElementById('addHabitReminderTime');
    timeInput.value = newHabitFormState.reminderTime || '';
    timeInput.addEventListener('input', e => {
        newHabitFormState.reminderTime = e.target.value;
        newHabitTouched.reminderTime = true;
        validateAddHabitForm();
    });
    // Color Picker
    const colorBtns = document.querySelectorAll('.add-habit-color-btn');
    colorBtns.forEach((btn,i) => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            let clr = ADD_HABIT_COLORS[i].value;
            newHabitFormState.color = clr;
            document.getElementById('addHabitColorPreview').style.background = clr;
            newHabitTouched.color = true;
            validateAddHabitForm();
        });
    });
}
function updateAddHabitFields() {
    // Category highlight
    const catSel = document.getElementById('addHabitCategory');
    Array.from(catSel.options).forEach((opt) => {
        opt.style.color = (opt.value === newHabitFormState.category) ? '#d4af37' : '';
    });
    // Color preview
    document.getElementById('addHabitColorPreview').style.background = newHabitFormState.color;
    // Emoji preview
    document.getElementById('addHabitEmojiPreview').textContent = newHabitFormState.emoji;
}
function focusFirstField() {
    setTimeout(()=>{
        const inp = document.getElementById('addHabitName');
        if(inp) inp.focus();
    }, 50);
}
// Validation Logic
function validateAddHabitForm() {
    let valid = true;
    // Clear
    ['habitName','category','reminderTime','emoji'].forEach(k=>{
        document.getElementById('addHabitError_'+k).textContent = '';
    });
    // Name: required, 3-50 chars
    let name = (newHabitFormState.habitName||'').trim();
    if(!name) {
        document.getElementById('addHabitError_habitName').textContent = 'Please enter a habit name';
        valid = false;
    } else if(name.length<3||name.length>50) {
        document.getElementById('addHabitError_habitName').textContent = 'Name must be 3-50 characters';
        valid = false;
    }
    // Category required
    if(!newHabitFormState.category) {
        document.getElementById('addHabitError_category').textContent = 'Please select a category';
        valid = false;
    }
    // Reminder time validation (if entered)
    let time = (newHabitFormState.reminderTime||'');
    if(time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        document.getElementById('addHabitError_reminderTime').textContent = 'Invalid time format (use HH:MM)';
        valid = false;
    }
    // No explicit emoji validation (show icon always)
    // Set
    addHabitSubmit.disabled = !valid;
    return valid;
}
// Handle form submit
addHabitForm && addHabitForm.addEventListener('submit', function(e){
    e.preventDefault();
    if(newHabitLoading) return;
    let valid = validateAddHabitForm();
    if(!valid) return; // errors will show inline
    addHabitSubmit.textContent = 'Creating...';
    newHabitLoading = true;
    addHabitSubmit.disabled = true;
    setTimeout(()=>{
        let newId = Date.now();
        let h = {
            id: newId,
            name: newHabitFormState.habitName.trim(),
            emoji: newHabitFormState.emoji || DEFAULT_NEW_HABIT.emoji,
            category: newHabitFormState.category,
            color: newHabitFormState.color,
            reminderTime: newHabitFormState.reminderTime || undefined,
            createdAt: Date.now(),
            streak: 0,
            bestStreak: 0,
            completionRate: 0,
            completed: false,
            dailyHistory: [],
        };
        // Add to array at the start
        habits.unshift(h);
        
        // Close modal first
        closeAddHabitModal();
        
        // Then render with animation
        renderHabits('new', newId);
        updateStats();
        
        // Success toast with habit name and encouragement
        addHabitSubmit.textContent = 'Create Habit';
        showToast('✨', `Habit "${h.name}" added successfully! Great! Keep going 💪`);
        
        // Scroll to new habit smoothly
        setTimeout(()=>{
            const newCard = document.querySelector(`.habit-card[data-id="${newId}"]`);
            if(newCard) {
                newCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }, 100);
        
        // Reset form state
        newHabitFormState = { ...DEFAULT_NEW_HABIT };
        newHabitTouched = {};
        newHabitLoading = false;
    }, 400);
});



// AI Assistant (Enhanced)
let aiChatHistory = [];

function initAI() {
    const orb = document.getElementById('aiOrb');
    const closeBtn = document.getElementById('aiCloseBtn');
    const minimizeBtn = document.getElementById('aiMinimizeBtn');
    const sendBtn = document.getElementById('aiSendBtn');
    const input = document.getElementById('aiInput');
    const charCount = document.getElementById('aiCharCount');
    
    orb.addEventListener('click', toggleAI);
    orb.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleAI();
        }
    });
    
    closeBtn && closeBtn.addEventListener('click', toggleAI);
    minimizeBtn && minimizeBtn.addEventListener('click', toggleAI);
    
    sendBtn && sendBtn.addEventListener('click', sendAIMessage);
    
    input && input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendAIMessage();
        }
    });
    
    input && input.addEventListener('input', (e) => {
        const len = e.target.value.length;
        if (charCount) charCount.textContent = `${len}/150`;
    });
    
    // Quick action buttons
    const quickActions = document.querySelectorAll('.ai-quickaction');
    quickActions.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
}

function toggleAI() {
    const chat = document.getElementById('aiChat');
    const badge = document.getElementById('aiNotificationBadge');
    
    if (chat.classList.contains('active')) {
        chat.classList.remove('active');
    } else {
        chat.classList.add('active');
        if (badge) badge.style.display = 'none';
        scrollAIToBottom();
    }
}

function scrollAIToBottom() {
    const messagesContainer = document.getElementById('aiMessages');
    if (messagesContainer) {
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 50);
    }
}

function showAITyping() {
    const indicator = document.getElementById('aiTypingIndicator');
    if (indicator) {
        indicator.style.display = 'block';
        scrollAIToBottom();
    }
}

function hideAITyping() {
    const indicator = document.getElementById('aiTypingIndicator');
    if (indicator) indicator.style.display = 'none';
}

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function sendAIMessage() {
    const input = document.getElementById('aiInput');
    const message = input.value.trim();
    if (!message) return;
    
    const messagesContainer = document.getElementById('aiMessages');
    const timestamp = getCurrentTime();
    
    // User message
    const userMsg = `
        <div class="ai-message user">
            <div class="ai-message-content">${escapeHtml(message)}</div>
            <span class="ai-message-timestamp">${timestamp}</span>
        </div>
    `;
    messagesContainer.innerHTML += userMsg;
    
    // Add to history
    aiChatHistory.push({ role: 'user', content: message, timestamp });
    
    input.value = '';
    document.getElementById('aiCharCount').textContent = '0/150';
    
    scrollAIToBottom();
    showAITyping();
    
    // AI response
    setTimeout(() => {
        hideAITyping();
        const response = getAIResponse(message);
        const aiTimestamp = getCurrentTime();
        const aiMsg = `
            <div class="ai-message">
                <div class="ai-message-avatar">🤖</div>
                <div class="ai-message-content">${response}</div>
                <span class="ai-message-timestamp">${aiTimestamp}</span>
            </div>
        `;
        messagesContainer.innerHTML += aiMsg;
        
        aiChatHistory.push({ role: 'ai', content: response, timestamp: aiTimestamp });
        scrollAIToBottom();
    }, 800 + Math.random() * 400);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function handleQuickAction(action) {
    const actions = {
        'analyze': 'Analyze my habits',
        'motivate': 'Give me motivation',
        'new': 'Suggest new habits',
        'progress': 'Check my progress',
        'streak': 'Give me streak tips',
        'advice': 'Give me daily advice'
    };
    
    const message = actions[action] || 'Help me';
    document.getElementById('aiInput').value = message;
    sendAIMessage();
}

function getTopHabit() {
    if (habits.length === 0) return 'your dedication';
    const sorted = [...habits].sort((a, b) => b.streak - a.streak);
    return sorted[0].name;
}

function getBestStreak() {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map(h => h.streak));
}

function getAIResponse(message) {
    const lower = message.toLowerCase();
    const completed = habits.filter(h => h.completed).length;
    const total = habits.length;
    const maxStreak = getBestStreak();
    const topHabit = getTopHabit();
    const hour = new Date().getHours();
    
    // Time-based context
    let greeting = '';
    if (hour < 12) greeting = 'Good morning!';
    else if (hour < 18) greeting = 'Good afternoon!';
    else greeting = 'Good evening!';
    
    // Analyze habits
    if (lower.includes('analyz') || lower.includes('habit')) {
        if (total === 0) {
            return `You haven't added any habits yet. Click the "New Habit" button to get started! 🎯`;
        }
        return `${greeting} Based on your data, you have <strong>${total} habits</strong>. Your strongest habit is <strong>${topHabit}</strong> with a ${maxStreak}-day streak! You've completed ${completed} habit${completed !== 1 ? 's' : ''} today. Keep going! 🔥`;
    }
    
    // Motivation
    if (lower.includes('motivat') || lower.includes('inspir') || lower.includes('encourage')) {
        const quotes = [
            `You have an amazing ${maxStreak}-day streak! That shows incredible dedication. Don't let it stop now! 💪`,
            `Every day you show up is a victory. You've completed ${completed} habits today - that's progress! 🌟`,
            `${topHabit} is your strongest habit. Use that momentum to build even more! 🚀`,
            `Small daily improvements lead to stunning results. You're on the right track! ✨`
        ];
        return quotes[Math.floor(Math.random() * quotes.length)];
    }
    
    // New habits suggestion
    if (lower.includes('new') || lower.includes('suggest') || lower.includes('recommend')) {
        return `Based on your current habits, I recommend adding: <br/>📚 <strong>Read 30 minutes</strong><br/>🧘 <strong>Morning meditation</strong><br/>💧 <strong>Drink 8 glasses of water</strong><br/><br/>Click the "+ New Habit" button to add one!`;
    }
    
    // Progress check
    if (lower.includes('progress') || lower.includes('check') || lower.includes('status')) {
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
        return `Today's Progress: <strong>${percent}%</strong> (${completed}/${total} habits completed)<br/>🔥 Current streak: <strong>${maxStreak} days</strong><br/>⭐ Top habit: <strong>${topHabit}</strong><br/><br/>You're doing great! Keep it up! 💪`;
    }
    
    // Streak tips
    if (lower.includes('streak') || lower.includes('tip')) {
        return `🔥 <strong>Streak Tips:</strong><br/>1. Set a daily reminder for your top habit<br/>2. Start small - consistency beats intensity<br/>3. Track your progress visually<br/>4. Reward yourself at milestones<br/>5. Never break the chain twice in a row<br/><br/>Your current best: ${maxStreak} days! 🎯`;
    }
    
    // Daily advice
    if (lower.includes('advice') || lower.includes('daily') || lower.includes('help')) {
        if (hour < 12) {
            return `${greeting} Start your day strong! Focus on completing your highest-priority habit first. Today's goal: ${topHabit}. You've got this! ☀️`;
        } else if (hour < 18) {
            return `${greeting} You've completed ${completed} habits today. Take a moment to review your progress and tackle one more! Stay focused! 💼`;
        } else {
            return `${greeting} Time to wind down! Reflect on today's wins and prepare for tomorrow. ${completed > 0 ? 'Great job on completing habits today!' : 'Tomorrow is a fresh start!'} 🌙`;
        }
    }
    
    // Default response
    return `${greeting} I'm your HabitPro Coach! I can help you:<br/>📊 Analyze your habits<br/>💪 Get motivated<br/>🎯 Suggest new habits<br/>📈 Check progress<br/>🔥 Share streak tips<br/>💬 Give daily advice<br/><br/>Just ask me anything! 🌟`;
}

// Toast Notifications
function showToast(icon, message) {
    const toast = document.getElementById('toast');
    document.getElementById('toastIcon').textContent = icon;
    document.getElementById('toastMsg').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Close modal on overlay click
document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') {
        closeModal();
    }
});

// Delete Habit Functions
function showDeleteModal(habitId) {
    event.stopPropagation();
    habitToDelete = habits.find(h => h.id === habitId);
    
    if (!habitToDelete) return;
    
    // Populate modal with habit info
    document.getElementById('deleteHabitEmoji').textContent = habitToDelete.emoji;
    document.getElementById('deleteHabitName').textContent = habitToDelete.name;
    document.getElementById('deleteStatStreak').textContent = habitToDelete.streak;
    
    // Calculate completion rate (for demo, using streak as basis)
    const completionRate = habitToDelete.completed ? 100 : Math.min(habitToDelete.streak * 5, 95);
    document.getElementById('deleteStatCompletion').textContent = completionRate + '%';
    
    // Show modal
    document.getElementById('deleteModalOverlay').classList.add('active');
}

function cancelDelete() {
    habitToDelete = null;
    document.getElementById('deleteModalOverlay').classList.remove('active');
}

function confirmDelete() {
    if (!habitToDelete) return;
    
    const deleteBtn = document.getElementById('confirmDeleteBtn');
    deleteBtn.textContent = 'Deleting...';
    deleteBtn.disabled = true;
    
    // Find the card element
    const card = document.querySelector(`.habit-card[data-id="${habitToDelete.id}"]`);
    
    setTimeout(() => {
        // Add deleting animation
        if (card) {
            card.classList.add('deleting');
        }
        
        // Wait for animation to complete
        setTimeout(() => {
            // Remove habit from array
            habits = habits.filter(h => h.id !== habitToDelete.id);
            
            // Close modal
            document.getElementById('deleteModalOverlay').classList.remove('active');
            
            // Reset button
            deleteBtn.textContent = 'Delete Habit';
            deleteBtn.disabled = false;
            
            // Re-render and update stats
            renderHabits();
            updateStats();
            
            // Show success toast
            showToast('✨', 'Habit deleted successfully!');
            
            habitToDelete = null;
        }, 200);
    }, 300);
}

// Close delete modal on overlay click
document.getElementById('deleteModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'deleteModalOverlay') {
        cancelDelete();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeDropdown();
        cancelDelete();
        const aiChat = document.getElementById('aiChat');
        if (aiChat.classList.contains('active')) {
            toggleAI();
        }
    }
});