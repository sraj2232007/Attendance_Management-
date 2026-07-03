// ============================================
// ATTENDANCE MANAGEMENT SYSTEM - JAVASCRIPT
// ============================================

class AttendanceSystem {
    constructor() {
        this.currentUser = null;
        this.users = [];
        this.files = [];
        this.attendance = [];
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.checkAuthState();
    }

    // ============================================
    // LOCAL STORAGE MANAGEMENT
    // ============================================

    loadFromLocalStorage() {
        const savedUsers = localStorage.getItem('attendanceUsers');
        const currentUser = localStorage.getItem('currentUser');
        const files = localStorage.getItem('attendanceFiles');
        
        this.users = savedUsers ? JSON.parse(savedUsers) : this.getDefaultUsers();
        this.currentUser = currentUser ? JSON.parse(currentUser) : null;
        this.files = files ? JSON.parse(files) : [];
        
        localStorage.setItem('attendanceUsers', JSON.stringify(this.users));
    }

    saveToLocalStorage() {
        localStorage.setItem('attendanceUsers', JSON.stringify(this.users));
        if (this.currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        }
        localStorage.setItem('attendanceFiles', JSON.stringify(this.files));
    }

    getDefaultUsers() {
        return [
            {
                id: 1,
                name: 'John Admin',
                email: 'admin@attendance.com',
                password: this.hashPassword('admin123'),
                role: 'Admin',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Jane Teacher',
                email: 'teacher@attendance.com',
                password: this.hashPassword('teacher123'),
                role: 'Teacher',
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                name: 'Mike Student',
                email: 'student@attendance.com',
                password: this.hashPassword('student123'),
                role: 'Student',
                createdAt: new Date().toISOString()
            }
        ];
    }

    // ============================================
    // AUTHENTICATION METHODS
    // ============================================

    hashPassword(password) {
        // Simple hash simulation (use bcrypt in production)
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    validatePassword(password) {
        return password.length >= 8;
    }

    validateForm(type) {
        const errors = {};

        if (type === 'login') {
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (!email) errors.email = 'Email is required';
            else if (!this.validateEmail(email)) errors.email = 'Invalid email format';

            if (!password) errors.password = 'Password is required';

            this.displayErrors('login', errors);
            return Object.keys(errors).length === 0;
        }

        if (type === 'signup') {
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            const role = document.getElementById('signupRole').value;
            const agreeTerms = document.getElementById('agreeTerms').checked;

            if (!name || name.length < 2) errors.name = 'Name must be at least 2 characters';
            if (!email) errors.email = 'Email is required';
            else if (!this.validateEmail(email)) errors.email = 'Invalid email format';
            else if (this.users.find(u => u.email === email)) errors.email = 'Email already registered';

            if (!password) errors.password = 'Password is required';
            else if (!this.validatePassword(password)) errors.password = 'Password must be at least 8 characters';

            if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
            if (!role) errors.role = 'Please select a role';
            if (!agreeTerms) errors.agreeTerms = 'You must agree to the terms';

            this.displayErrors('signup', errors);
            return Object.keys(errors).length === 0;
        }

        return false;
    }

    displayErrors(type, errors) {
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

        // Display new errors
        Object.keys(errors).forEach(field => {
            const errorElement = document.getElementById(`${type}${field.charAt(0).toUpperCase() + field.slice(1)}Error`);
            if (errorElement) {
                errorElement.textContent = errors[field];
            }
        });
    }

    async login(email, password) {
        try {
            const res = await fetch('http://localhost:8080/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                this.showMessage(err.error || 'Invalid email or password', 'error');
                return false;
            }

            const user = await res.json();
            this.currentUser = user;
            this.currentUser.lastLogin = new Date().toISOString();
            this.saveToLocalStorage();
            this.showMessage('Login successful!', 'success');
            return true;
        } catch (e) {
            this.showMessage('Cannot reach backend', 'error');
            return false;
        }
    }

    redirectToRolePage(role) {
        if (role === 'Teacher') {
            window.location.href = './teacher.html';
        } else if (role === 'Admin') {
            window.location.href = './admin.html';
        } else {
            window.location.href = './student.html';
        }
    }

    async signup(name, email, password, role) {
        try {
            const res = await fetch('http://localhost:8080/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                this.showMessage(err.error || 'Signup failed', 'error');
                return false;
            }

            const user = await res.json();
            this.currentUser = user;
            this.saveToLocalStorage();
            this.showMessage('Account created successfully!', 'success');
            return true;
        } catch (e) {
            this.showMessage('Cannot reach backend', 'error');
            return false;
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showAuthPage();
    }

    // ============================================
    // UI MANAGEMENT
    // ============================================

    checkAuthState() {
        if (this.currentUser) {
            this.redirectToRolePage(this.currentUser.role);
        } else {
            this.showAuthPage();
        }
    }

    showAuthPage() {
        document.getElementById('authContainer').style.display = 'flex';
        document.getElementById('dashboardContainer').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('dashboardContainer').style.display = 'flex';
        this.setupDashboard();
    }

    setupDashboard() {
        // Update user info
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userRole').textContent = this.currentUser.role;

        // Show/hide admin panel
        const adminNav = document.getElementById('adminNav');
        if (this.currentUser.role === 'Admin') {
            adminNav.style.display = 'block';
            this.loadAdminPanel();
        } else {
            adminNav.style.display = 'none';
        }

        // Load dashboard data
        this.loadDashboard();
        this.loadAttendanceSection();
        this.loadFilesSection();
    }

    loadDashboard() {
        const greeting = `Welcome back, ${this.currentUser.name}!`;
        document.getElementById('dashboardGreeting').textContent = greeting;

        // Calculate statistics
        const userFiles = this.files.filter(f => f.userId === this.currentUser.id);
        document.getElementById('attendanceRate').textContent = '85%';
        document.getElementById('totalClasses').textContent = '24';
        document.getElementById('filesUploaded').textContent = userFiles.length;
        document.getElementById('lastActive').textContent = 'Just now';
    }

    showMessage(message, type) {
        const messageEl = document.getElementById('authMessage');
        messageEl.textContent = message;
        messageEl.className = `auth-message show ${type}`;
        setTimeout(() => {
            messageEl.classList.remove('show');
        }, 4000);
    }

    // ============================================
    // FILE MANAGEMENT
    // ============================================

    setupFileUpload() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        uploadArea.addEventListener('click', () => fileInput.click());

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            this.handleFiles(e.dataTransfer.files);
        });

        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
    }

    handleFiles(files) {
        Array.from(files).forEach(file => {
            if (!this.validateFile(file)) {
                this.showMessage(`File ${file.name} is not supported`, 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const newFile = {
                    id: Date.now(),
                    userId: this.currentUser.id,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    uploadedAt: new Date().toISOString(),
                    data: e.target.result
                };

                this.files.push(newFile);
                this.saveToLocalStorage();
                this.loadFilesSection();
                this.showMessage(`File ${file.name} uploaded successfully`, 'success');
            };
            reader.readAsArrayBuffer(file);
        });
    }

    validateFile(file) {
        const allowedExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'png', 'jpg', 'jpeg', 'gif'];
        const fileExtension = file.name.split('.').pop().toLowerCase();
        return allowedExtensions.includes(fileExtension);
    }

    getFileIcon(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        const icons = {
            pdf: '📄',
            doc: '📝',
            docx: '📝',
            xls: '📊',
            xlsx: '📊',
            png: '🖼️',
            jpg: '🖼️',
            jpeg: '🖼️',
            gif: '🎞️'
        };
        return icons[extension] || '📎';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    loadFilesSection() {
        const userFiles = this.files.filter(f => f.userId === this.currentUser.id);
        const filesList = document.getElementById('filesList');
        const fileCount = document.getElementById('fileCount');

        fileCount.textContent = `${userFiles.length} file${userFiles.length !== 1 ? 's' : ''}`;

        if (userFiles.length === 0) {
            filesList.innerHTML = '<p class="empty-state">No files uploaded yet. Start by uploading a file above.</p>';
            return;
        }

        filesList.innerHTML = userFiles.map(file => `
            <div class="file-item" onclick="system.openFileModal(${file.id})">
                <div class="file-icon">${this.getFileIcon(file.name)}</div>
                <div class="file-name">${file.name}</div>
                <div class="file-info">
                    <span>${this.formatFileSize(file.size)}</span>
                    <span>${new Date(file.uploadedAt).toLocaleDateString()}</span>
                </div>
            </div>
        `).join('');
    }

    openFileModal(fileId) {
        const file = this.files.find(f => f.id === fileId);
        if (!file) return;

        document.getElementById('modalFileName').textContent = file.name;
        document.getElementById('modalFileSize').textContent = this.formatFileSize(file.size);
        document.getElementById('modalFileType').textContent = file.type || 'Unknown';
        document.getElementById('modalFileDate').textContent = new Date(file.uploadedAt).toLocaleString();

        const downloadBtn = document.getElementById('downloadBtn');
        const deleteBtn = document.getElementById('deleteBtn');

        downloadBtn.onclick = () => this.downloadFile(file);
        deleteBtn.onclick = () => this.deleteFile(file.id);

        document.getElementById('fileModal').style.display = 'flex';
    }

    downloadFile(file) {
        const link = document.createElement('a');
        const blob = new Blob([new Uint8Array(file.data)], { type: file.type });
        link.href = URL.createObjectURL(blob);
        link.download = file.name;
        link.click();
        this.showMessage('File downloaded successfully', 'success');
    }

    deleteFile(fileId) {
        if (!confirm('Are you sure you want to delete this file?')) return;

        this.files = this.files.filter(f => f.id !== fileId);
        this.saveToLocalStorage();
        this.loadFilesSection();
        document.getElementById('fileModal').style.display = 'none';
        this.showMessage('File deleted successfully', 'success');
    }

    closeFileModal() {
        document.getElementById('fileModal').style.display = 'none';
    }

    // ============================================
    // ATTENDANCE MANAGEMENT
    // ============================================

    loadAttendanceSection() {
        const attendanceBody = document.getElementById('attendanceBody');
        const studentAttendance = document.getElementById('studentAttendance');
        const teacherAttendance = document.getElementById('teacherAttendance');

        if (this.currentUser.role === 'Student') {
            studentAttendance.style.display = 'block';
            teacherAttendance.style.display = 'none';
            
            const sampleAttendance = [
                { date: '2024-01-15', class: 'Mathematics 101', status: 'present' },
                { date: '2024-01-14', class: 'English 201', status: 'present' },
                { date: '2024-01-13', class: 'Science 301', status: 'absent' },
                { date: '2024-01-12', class: 'History 101', status: 'late' }
            ];

            attendanceBody.innerHTML = sampleAttendance.map(record => `
                <tr>
                    <td>${new Date(record.date).toLocaleDateString()}</td>
                    <td>${record.class}</td>
                    <td><span class="status-badge status-${record.status}">${record.status}</span></td>
                </tr>
            `).join('');
        } else if (this.currentUser.role === 'Teacher') {
            studentAttendance.style.display = 'none';
            teacherAttendance.style.display = 'block';
        }
    }

    // ============================================
    // ADMIN PANEL
    // ============================================

    loadAdminPanel() {
        const usersTableBody = document.getElementById('usersTableBody');
        const totalUsers = document.getElementById('totalUsers');
        const activeUsers = document.getElementById('activeUsers');
        const totalFilesSystem = document.getElementById('totalFilesSystem');

        // Update statistics
        totalUsers.textContent = this.users.length;
        activeUsers.textContent = Math.ceil(this.users.length * 0.7);
        totalFilesSystem.textContent = this.files.length;

        // Update users table
        usersTableBody.innerHTML = this.users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="user-role">${user.role}</span></td>
                <td>
                    <button onclick="system.deleteUser(${user.id})" class="btn-danger" style="padding: 5px 10px; font-size: 12px;">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    deleteUser(userId) {
        if (userId === this.currentUser.id) {
            this.showMessage('Cannot delete your own account', 'error');
            return;
        }

        if (!confirm('Are you sure you want to delete this user?')) return;

        this.users = this.users.filter(u => u.id !== userId);
        this.files = this.files.filter(f => f.userId !== userId);
        this.saveToLocalStorage();
        this.loadAdminPanel();
        this.showMessage('User deleted successfully', 'success');
    }

    // ============================================
    // PASSWORD STRENGTH INDICATOR
    // ============================================

    checkPasswordStrength(password) {
        const strengthBar = document.getElementById('strengthBar');
        if (!strengthBar) return;

        strengthBar.className = 'strength-bar';

        if (password.length < 8) return;
        
        let strength = 0;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 1) strengthBar.classList.add('weak');
        else if (strength <= 2) strengthBar.classList.add('medium');
        else strengthBar.classList.add('strong');
    }

    // ============================================
    // EVENT LISTENERS SETUP
    // ============================================

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchAuthMode(tab.dataset.mode));
        });

        // Mode switch button
        document.getElementById('switchModeButton').addEventListener('click', (e) => {
            e.preventDefault();
            const nextMode = document.getElementById('loginForm').classList.contains('active') ? 'signup' : 'login';
            this.switchAuthMode(nextMode);
        });

        // Login form
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!this.validateForm('login')) return;

            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (await this.login(email, password)) {
                setTimeout(() => this.redirectToRolePage(this.currentUser.role), 500);
            }
        });

        // Signup form
        document.getElementById('signupForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!this.validateForm('signup')) return;

            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const role = document.getElementById('signupRole').value;

            if (await this.signup(name, email, password, role)) {
                setTimeout(() => this.redirectToRolePage(this.currentUser.role), 500);
            }
        });

        // Password strength checker
        document.getElementById('signupPassword')?.addEventListener('input', (e) => {
            this.checkPasswordStrength(e.target.value);
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                this.logout();
            }
        });

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection(link.dataset.section);
            });
        });

        // File modal close
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeFileModal();
        });

        document.getElementById('fileModal').addEventListener('click', (e) => {
            if (e.target.id === 'fileModal') {
                this.closeFileModal();
            }
        });

        // File upload
        this.setupFileUpload();

        // Demo credentials button (for development)
        this.setupDemoCredentials();
    }

    switchAuthMode(mode) {
        const tabs = document.querySelectorAll('.tab');
        const forms = document.querySelectorAll('.auth-form');

        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.mode === mode);
        });

        forms.forEach(form => {
            form.classList.toggle('active', form.id === (mode === 'login' ? 'loginForm' : 'signupForm'));
        });

        // Update switch hint
        const hint = document.getElementById('switchHint');
        const button = document.getElementById('switchModeButton');

        if (mode === 'login') {
            hint.textContent = 'New here?';
            button.textContent = 'Create an account';
        } else {
            hint.textContent = 'Already have an account?';
            button.textContent = 'Sign in';
        }

        // Clear errors
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        document.getElementById('authMessage').classList.remove('show');
    }

    switchSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionId).classList.add('active');

        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.section === sectionId);
        });

        // Reload section data
        if (sectionId === 'admin') {
            this.loadAdminPanel();
        } else if (sectionId === 'attachments') {
            this.loadFilesSection();
        }
    }

    setupDemoCredentials() {
        // This adds a dev note to the auth page
        const authCard = document.querySelector('.auth-card');
        const demoNote = document.createElement('div');
        demoNote.style.marginTop = '15px';
        demoNote.style.padding = '10px';
        demoNote.style.background = '#e0f2fe';
        demoNote.style.borderRadius = '5px';
        demoNote.style.fontSize = '12px';
        demoNote.style.color = '#0369a1';
        demoNote.innerHTML = `
            <strong>Demo Credentials:</strong><br>
            👤 Student: student@attendance.com / student123<br>
            👨‍🏫 Teacher: teacher@attendance.com / teacher123<br>
            ⚙️ Admin: admin@attendance.com / admin123
        `;
        authCard.appendChild(demoNote);
    }
}

// Initialize system when DOM is ready
let system;
document.addEventListener('DOMContentLoaded', () => {
    system = new AttendanceSystem();
});