// ========== AKTU CURRICULUM DATABASE ==========
const AKTU_CURRICULUM = {
    1: {
        odd: [
            { name: 'Engineering Mathematics I', code: 'KAS101', credits: 4, type: 'theory', hours: 4 },
            { name: 'Physics I', code: 'KPH101', credits: 4, type: 'both', hours: 4 },
            { name: 'Chemistry I', code: 'KCH101', credits: 4, type: 'both', hours: 4 },
            { name: 'Basic Electrical Engineering', code: 'KBE101', credits: 4, type: 'both', hours: 4 },
            { name: 'Engineering Graphics', code: 'KEG101', credits: 2, type: 'practical', hours: 3 },
        ],
        even: [
            { name: 'Engineering Mathematics II', code: 'KAS102', credits: 4, type: 'theory', hours: 4 },
            { name: 'Physics II', code: 'KPH102', credits: 4, type: 'both', hours: 4 },
            { name: 'Chemistry II', code: 'KCH102', credits: 4, type: 'both', hours: 4 },
            { name: 'Basic Electronics Engineering', code: 'KBE102', credits: 4, type: 'both', hours: 4 },
            { name: 'Web Technologies', code: 'KCS102', credits: 2, type: 'practical', hours: 3 },
        ]
    },
    2: {
        odd: [
            { name: 'Data Structures', code: 'KCS201', credits: 4, type: 'both', hours: 4 },
            { name: 'Digital Logic Design', code: 'KEC201', credits: 4, type: 'both', hours: 4 },
            { name: 'Discrete Mathematics', code: 'KAS201', credits: 4, type: 'theory', hours: 4 },
            { name: 'Object Oriented Programming', code: 'KCS203', credits: 4, type: 'both', hours: 4 },
            { name: 'Environmental Science', code: 'KEN201', credits: 2, type: 'theory', hours: 2 },
        ],
        even: [
            { name: 'Algorithms', code: 'KCS202', credits: 4, type: 'both', hours: 4 },
            { name: 'Database Management System', code: 'KCS204', credits: 4, type: 'both', hours: 4 },
            { name: 'Operating Systems', code: 'KCS206', credits: 4, type: 'both', hours: 4 },
            { name: 'Formal Languages & Automata', code: 'KAS204', credits: 4, type: 'theory', hours: 4 },
            { name: 'Internet of Things', code: 'KEC204', credits: 2, type: 'practical', hours: 3 },
        ]
    },
    3: {
        odd: [
            { name: 'Computer Networks', code: 'KCS301', credits: 4, type: 'both', hours: 4 },
            { name: 'Compiler Design', code: 'KCS303', credits: 4, type: 'both', hours: 4 },
            { name: 'Theory of Computation', code: 'KAS301', credits: 4, type: 'theory', hours: 4 },
            { name: 'Artificial Intelligence', code: 'KCS305', credits: 4, type: 'both', hours: 4 },
            { name: 'Advanced Java Programming', code: 'KCS307', credits: 2, type: 'practical', hours: 3 },
        ],
        even: [
            { name: 'Software Engineering', code: 'KCS302', credits: 4, type: 'both', hours: 4 },
            { name: 'Database Design Lab', code: 'KCS304', credits: 4, type: 'practical', hours: 3 },
            { name: 'Web Application Development', code: 'KCS306', credits: 4, type: 'both', hours: 4 },
            { name: 'Distributed Systems', code: 'KCS308', credits: 4, type: 'theory', hours: 4 },
            { name: 'Machine Learning Basics', code: 'KCS310', credits: 2, type: 'practical', hours: 3 },
        ]
    },
    4: {
        odd: [
            { name: 'Advanced Algorithms', code: 'KCS401', credits: 4, type: 'both', hours: 4 },
            { name: 'Cloud Computing', code: 'KCS403', credits: 4, type: 'both', hours: 4 },
            { name: 'Information Security', code: 'KCS405', credits: 4, type: 'theory', hours: 4 },
            { name: 'Project Work', code: 'KCS410', credits: 8, type: 'practical', hours: 6 },
        ],
        even: [
            { name: 'Cyber Security', code: 'KCS402', credits: 4, type: 'both', hours: 4 },
            { name: 'Big Data Analytics', code: 'KCS404', credits: 4, type: 'both', hours: 4 },
            { name: 'Natural Language Processing', code: 'KCS406', credits: 4, type: 'theory', hours: 4 },
            { name: 'Major Project', code: 'KCS411', credits: 8, type: 'practical', hours: 6 },
        ]
    }
};

const FINE_TYPES = {
    bunking: { label: 'Class Bunking', defaultAmount: 500 },
    misconduct: { label: 'Misconduct', defaultAmount: 1000 },
    late: { label: 'Late Submission', defaultAmount: 300 },
    lab: { label: 'Lab Absence', defaultAmount: 400 },
    behavior: { label: 'Behavioral Issue', defaultAmount: 750 },
    other: { label: 'Other', defaultAmount: 500 }
};

// ========== STATE MANAGEMENT ==========
let appState = {
    teacher: {
        name: 'Dr. Priya Sharma',
        department: 'Computer Science Dept.',
        email: 'priya.sharma@university.edu'
    },
    settings: {
        theme: 'dark',
        autosave: false,
        defaultForm: '1',
        defaultSemester: 'odd'
    },
    currentForm: '1',
    currentSemester: 'odd',
    currentSection: 'A',
    currentSubject: '',
    currentDate: new Date().toISOString().split('T')[0],
    students: [],
    fines: [],
    charts: {
        attendance: null,
        section: null
    }
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('App initializing...');

    const savedUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!savedUser || savedUser.role?.toLowerCase() !== 'teacher') {
        window.location.href = './login.html';
        return;
    }

    appState.teacher.name = savedUser.name || appState.teacher.name;
    appState.teacher.email = savedUser.email || appState.teacher.email;

    // Load data from storage
    loadSettingsFromStorage();
    loadStudentsData();
    loadFinesData();
    
    // Apply settings
    applySettings();
    
    // Initialize UI
    initializeSidebar();
    initializeHeader();
    initializeControls();
    initializeModals();
    populateStudentSelects();
    updateSectionsForForm('1');
    updateSubjectsForFormSemester('1', 'odd');
    
    // Initialize statistics and charts
    updateStatistics();
    setTimeout(() => {
        initializeCharts();
    }, 500);
    
    // Set dates to today
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.value = today;
    });
    
    console.log('App initialized successfully');
});

// ========== SETTINGS & STORAGE ==========
function loadSettingsFromStorage() {
    try {
        const stored = localStorage.getItem('teacherDashboardSettings');
        if (stored) {
            appState.settings = JSON.parse(stored);
        }
        const teacherInfo = localStorage.getItem('teacherInfo');
        if (teacherInfo) {
            appState.teacher = JSON.parse(teacherInfo);
        }
    } catch (e) {
        console.error('Error loading settings:', e);
    }
}

function saveSettingsToStorage() {
    try {
        localStorage.setItem('teacherDashboardSettings', JSON.stringify(appState.settings));
        localStorage.setItem('teacherInfo', JSON.stringify(appState.teacher));
    } catch (e) {
        console.error('Error saving settings:', e);
    }
}

function applySettings() {
    const theme = appState.settings.theme;
    if (theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
    
    if (document.getElementById('teacherName')) {
        document.getElementById('teacherName').textContent = appState.teacher.name;
    }
}

// ========== SIDEBAR & NAVIGATION ==========
function initializeSidebar() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            
            if (section === 'logout') {
                if (confirm('Are you sure you want to logout?')) {
                    localStorage.removeItem('currentUser');
                    window.location.href = './login.html';
                }
                return;
            }
            
            showSection(section);
            
            // Update active nav
            document.querySelectorAll('.nav-link').forEach(l => {
                l.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        // Refresh specific sections
        if (sectionId === 'reports') {
            refreshReports();
        } else if (sectionId === 'subjects') {
            renderSubjectsGrid();
        } else if (sectionId === 'fines') {
            renderFinesTable();
        }
    }
}

// ========== HEADER ==========
function initializeHeader() {
    const nameEl = document.getElementById('teacherName');
    if (nameEl) {
        nameEl.textContent = appState.teacher.name;
    }
}

// ========== CONTROLS SETUP ==========
function initializeControls() {
    // Dashboard controls
    const dashControls = ['dashForm', 'dashSemester', 'dashSubject'];
    dashControls.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', function() {
                appState.currentForm = document.getElementById('dashForm').value;
                appState.currentSemester = document.getElementById('dashSemester').value;
                updateSectionsForForm(appState.currentForm);
                updateSubjectsForFormSemester(appState.currentForm, appState.currentSemester);
                updateStatistics();
            });
        }
    });
    
    // Attendance controls
    const attControls = ['attForm', 'attSemester'];
    attControls.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', function() {
                appState.currentForm = document.getElementById('attForm').value;
                appState.currentSemester = document.getElementById('attSemester').value;
                updateSectionsForForm(appState.currentForm);
                updateSubjectsForFormSemester(appState.currentForm, appState.currentSemester);
                updateAttendanceTable();
            });
        }
    });
    
    const attSubject = document.getElementById('attSubject');
    if (attSubject) {
        attSubject.addEventListener('change', updateAttendanceTable);
    }
    
    const attDate = document.getElementById('attDate');
    if (attDate) {
        attDate.addEventListener('change', updateAttendanceTable);
    }
    
    // Button controls
    const saveAttBtn = document.getElementById('saveAttendanceBtn');
    if (saveAttBtn) {
        saveAttBtn.addEventListener('click', saveAttendance);
    }
    
    const generateQRBtn = document.getElementById('generateQRBtn');
    if (generateQRBtn) {
        generateQRBtn.addEventListener('click', generateAttendanceQR);
    }
    
    const exportCSVBtn = document.getElementById('exportCSVBtn');
    if (exportCSVBtn) {
        exportCSVBtn.addEventListener('click', exportAttendanceCSV);
    }
    
    const selectAllBtn = document.getElementById('selectAllBtn');
    if (selectAllBtn) {
        selectAllBtn.addEventListener('click', selectAllStudents);
    }
    
    const deselectAllBtn = document.getElementById('deselectAllBtn');
    if (deselectAllBtn) {
        deselectAllBtn.addEventListener('click', deselectAllStudents);
    }
    
    // Subject controls
    const subForm = document.getElementById('subForm');
    const subSemester = document.getElementById('subSemester');
    if (subForm) subForm.addEventListener('change', renderSubjectsGrid);
    if (subSemester) subSemester.addEventListener('change', renderSubjectsGrid);
    
    const addSubjectBtn = document.getElementById('addNewSubjectBtn');
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', openAddSubjectModal);
    }
    
    // Fine controls
    const fineForm = document.getElementById('fineForm');
    if (fineForm) {
        fineForm.addEventListener('change', renderFinesTable);
    }
    
    const addFineBtn = document.getElementById('addFineBtn');
    if (addFineBtn) {
        addFineBtn.addEventListener('click', openAddFineModal);
    }
    
    // Report controls
    const generateReportBtn = document.getElementById('generateReportBtn');
    if (generateReportBtn) {
        generateReportBtn.addEventListener('click', refreshReports);
    }
    
    const exportReportBtn = document.getElementById('exportReportBtn');
    if (exportReportBtn) {
        exportReportBtn.addEventListener('click', exportReport);
    }
    
    // Settings controls
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', handleSaveSettings);
    }
    
    const resetSettingsBtn = document.getElementById('resetSettingsBtn');
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', handleResetSettings);
    }
    
    const exportSettingsBtn = document.getElementById('exportSettingsBtn');
    if (exportSettingsBtn) {
        exportSettingsBtn.addEventListener('click', handleExportSettings);
    }
    
    const importSettingsBtn = document.getElementById('importSettingsBtn');
    if (importSettingsBtn) {
        importSettingsBtn.addEventListener('click', () => {
            document.getElementById('importSettingsFile').click();
        });
    }
    
    const importFile = document.getElementById('importSettingsFile');
    if (importFile) {
        importFile.addEventListener('change', handleImportSettings);
    }
}

// ========== STUDENTS DATA ==========
function loadStudentsData() {
    try {
        const stored = localStorage.getItem('teacherDashboard_students');
        if (stored) {
            appState.students = JSON.parse(stored);
        } else {
            appState.students = generateDefaultStudents();
            saveStudentsData();
        }
    } catch (e) {
        console.error('Error loading students:', e);
        appState.students = generateDefaultStudents();
        saveStudentsData();
    }
}

function generateDefaultStudents() {
    const firstNames = ['Aarav', 'Ananya', 'Arjun', 'Aisha', 'Aman', 'Bhavna', 'Brijesh', 'Chirag', 'Deepak', 'Disha',
                       'Esha', 'Harsh', 'Isha', 'Jaswant', 'Kavya', 'Karan', 'Lata', 'Mohan', 'Nisha', 'Nikhil',
                       'Priya', 'Rajesh', 'Sneha', 'Sushant', 'Tanvi', 'Vikram', 'Vineet', 'Yuki', 'Zara', 'Zoe'];
    
    const lastNames = ['Singh', 'Verma', 'Patel', 'Khan', 'Kumar', 'Sharma', 'Joshi', 'Desai', 'Reddy', 'Gupta',
                      'Nair', 'Malhotra', 'Iyer', 'Rao', 'Menon', 'Kapoor', 'Devi', 'Tanaka', 'Ahmed', 'Martinez'];
    
    const students = [];
    for (let i = 0; i < 30; i++) {
        students.push({
            rollNo: `CS${String(i + 1).padStart(3, '0')}`,
            name: `${firstNames[i]} ${lastNames[i]}`,
            section: 'A'
        });
    }
    return students;
}

function saveStudentsData() {
    try {
        localStorage.setItem('teacherDashboard_students', JSON.stringify(appState.students));
    } catch (e) {
        console.error('Error saving students:', e);
    }
}

function populateStudentSelects() {
    const studentSelect = document.getElementById('modalFineStudent');
    if (studentSelect) {
        studentSelect.innerHTML = '';
        appState.students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.rollNo;
            option.textContent = `${student.rollNo} - ${student.name}`;
            studentSelect.appendChild(option);
        });
    }
}

// ========== SECTION & SUBJECT FUNCTIONS ==========
function getSectionsForForm(form) {
    const sectionMap = {
        '1': ['A', 'B', 'C'],
        '2': ['A', 'B', 'C'],
        '3': ['A', 'B'],
        '4': ['A', 'B']
    };
    return sectionMap[form] || ['A'];
}

function getSubjectsForFormSemester(form, semester) {
    if (AKTU_CURRICULUM[form] && AKTU_CURRICULUM[form][semester]) {
        return AKTU_CURRICULUM[form][semester];
    }
    return [];
}

function updateSectionsForForm(form) {
    const sections = getSectionsForForm(form);
    const sectionSelects = document.querySelectorAll('select[id$="Section"]');
    
    sectionSelects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '';
        sections.forEach(section => {
            const option = document.createElement('option');
            option.value = section;
            option.textContent = `Section ${section}`;
            select.appendChild(option);
        });
        if (currentValue && sections.includes(currentValue)) {
            select.value = currentValue;
        } else {
            select.value = sections[0];
            appState.currentSection = sections[0];
        }
    });
}

function updateSubjectsForFormSemester(form, semester) {
    const subjects = getSubjectsForFormSemester(form, semester);
    const subjectSelects = document.querySelectorAll('select[id$="Subject"]');
    
    subjectSelects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '';
        subjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.name;
            option.textContent = subject.name;
            select.appendChild(option);
        });
        if (subjects.length > 0) {
            if (currentValue && subjects.find(s => s.name === currentValue)) {
                select.value = currentValue;
            } else {
                select.value = subjects[0].name;
                appState.currentSubject = subjects[0].name;
            }
        }
    });
}

// ========== ATTENDANCE FUNCTIONS ==========
function updateAttendanceTable() {
    const form = document.getElementById('attForm').value || '1';
    const semester = document.getElementById('attSemester').value || 'odd';
    const subject = document.getElementById('attSubject').value;
    const date = document.getElementById('attDate').value;
    
    appState.currentForm = form;
    appState.currentSemester = semester;
    appState.currentSubject = subject;
    appState.currentDate = date;
    
    const tbody = document.getElementById('studentTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    appState.students.forEach(student => {
        const row = document.createElement('tr');
        
        // Check if student was present
        const key = `attendance_${form}_${semester}_${subject}_${date}_${student.rollNo}`;
        const stored = localStorage.getItem(key);
        const isPresent = stored === 'true';
        
        row.innerHTML = `
            <td>${student.rollNo}</td>
            <td>${student.name}</td>
            <td><input type="checkbox" class="attend-check" data-roll="${student.rollNo}" ${isPresent ? 'checked' : ''}></td>
            <td><textarea class="attend-notes" data-roll="${student.rollNo}" placeholder="Notes..."></textarea></td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Add change listeners
    document.querySelectorAll('.attend-check').forEach(cb => {
        cb.addEventListener('change', () => {
            if (appState.settings.autosave) {
                saveAttendance();
            }
        });
    });
}

function selectAllStudents() {
    document.querySelectorAll('.attend-check').forEach(cb => {
        cb.checked = true;
    });
    showToast('All students marked present', 'success');
}

function deselectAllStudents() {
    document.querySelectorAll('.attend-check').forEach(cb => {
        cb.checked = false;
    });
    showToast('All students marked absent', 'warning');
}

function saveAttendance() {
    const form = document.getElementById('attForm').value;
    const semester = document.getElementById('attSemester').value;
    const subject = document.getElementById('attSubject').value;
    const date = document.getElementById('attDate').value;
    
    if (!subject || !date) {
        showToast('Please select subject and date', 'warning');
        return;
    }
    
    let count = 0;
    document.querySelectorAll('.attend-check').forEach(cb => {
        const rollNo = cb.dataset.roll;
        const isPresent = cb.checked;
        const key = `attendance_${form}_${semester}_${subject}_${date}_${rollNo}`;
        localStorage.setItem(key, isPresent ? 'true' : 'false');
        if (isPresent) count++;
    });
    
    showToast(`Attendance saved! ${count} students marked present.`, 'success');
    updateStatistics();
}

function generateAttendanceQR() {
    const form = document.getElementById('attForm').value;
    const semester = document.getElementById('attSemester').value;
    const subject = document.getElementById('attSubject').value;
    const date = document.getElementById('attDate').value;
    
    if (!subject || !date) {
        showToast('Please select subject and date', 'warning');
        return;
    }
    
    let present = 0;
    let absent = 0;
    
    document.querySelectorAll('.attend-check').forEach(cb => {
        if (cb.checked) {
            present++;
        } else {
            absent++;
        }
    });
    
    const total = appState.students.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    
    const payload = `AMS|${subject}|${date}|Present:${present}|Absent:${absent}|Percentage:${percentage}%|Teacher:${appState.teacher.name}`;
    
    const qrSection = document.getElementById('qrSection');
    const qrContainer = document.getElementById('qrContainer');
    
    if (!qrContainer) {
        showToast('QR container not found', 'error');
        return;
    }
    
    // Clear previous QR
    qrContainer.innerHTML = '';
    
    try {
        // Generate new QR
        new QRCode(qrContainer, {
            text: payload,
            width: 250,
            height: 250,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });
        
        const qrInfo = document.getElementById('qrInfo');
        if (qrInfo) {
            qrInfo.textContent = `${subject} | ${date} | Present: ${present} | Absent: ${absent} | Attendance: ${percentage}%`;
        }
        
        if (qrSection) {
            qrSection.classList.remove('hidden');
        }
        
        showToast('QR Code generated successfully!', 'success');
    } catch (e) {
        console.error('QR Error:', e);
        showToast('Error generating QR code', 'error');
    }
}

function exportAttendanceCSV() {
    const form = document.getElementById('attForm').value;
    const semester = document.getElementById('attSemester').value;
    const subject = document.getElementById('attSubject').value;
    const date = document.getElementById('attDate').value;
    
    if (!subject || !date) {
        showToast('Please select subject and date', 'warning');
        return;
    }
    
    let csv = 'Roll No.,Name,Status\n';
    
    document.querySelectorAll('.attend-check').forEach(cb => {
        const rollNo = cb.dataset.roll;
        const student = appState.students.find(s => s.rollNo === rollNo);
        const status = cb.checked ? 'Present' : 'Absent';
        if (student) {
            csv += `${rollNo},${student.name},${status}\n`;
        }
    });
    
    downloadCSV(csv, `attendance_${subject}_${date}.csv`);
    showToast('Attendance exported successfully!', 'success');
}

// ========== SUBJECTS FUNCTIONS ==========
function renderSubjectsGrid() {
    const form = document.getElementById('subForm').value || '1';
    const semester = document.getElementById('subSemester').value || 'odd';
    const subjects = getSubjectsForFormSemester(form, semester);
    
    const container = document.getElementById('subjectsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (subjects.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;">No subjects available</p>';
        return;
    }
    
    subjects.forEach(subject => {
        const card = document.createElement('div');
        card.className = 'subject-card';
        card.innerHTML = `
            <h4>${subject.name}</h4>
            <div class="subject-code">${subject.code}</div>
            <div class="subject-details">
                <span><strong>Credits:</strong> ${subject.credits}</span>
                <span><strong>Type:</strong> ${subject.type.charAt(0).toUpperCase() + subject.type.slice(1)}</span>
                <span><strong>Hours/Week:</strong> ${subject.hours}</span>
            </div>
            <div class="subject-card-actions">
                <button class="btn-secondary" onclick="editSubject('${subject.code}')">Edit</button>
                <button class="btn-danger" onclick="deleteSubject('${form}', '${semester}', '${subject.code}')">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function editSubject(code) {
    showToast('Edit functionality coming soon!', 'info');
}

function deleteSubject(form, semester, code) {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    
    const subjects = getSubjectsForFormSemester(form, semester);
    const filtered = subjects.filter(s => s.code !== code);
    
    try {
        localStorage.setItem(`subjects_${form}_${semester}`, JSON.stringify(filtered));
        renderSubjectsGrid();
        showToast('Subject deleted successfully!', 'success');
    } catch (e) {
        showToast('Error deleting subject', 'error');
    }
}

// ========== FINES FUNCTIONS ==========
function loadFinesData() {
    try {
        const stored = localStorage.getItem('teacherDashboard_fines');
        if (stored) {
            appState.fines = JSON.parse(stored);
        } else {
            appState.fines = [];
        }
    } catch (e) {
        console.error('Error loading fines:', e);
        appState.fines = [];
    }
}

function saveFinesData() {
    try {
        localStorage.setItem('teacherDashboard_fines', JSON.stringify(appState.fines));
    } catch (e) {
        console.error('Error saving fines:', e);
    }
}

function renderFinesTable() {
    const form = document.getElementById('fineForm').value || '1';
    const tbody = document.getElementById('finesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const formFines = appState.fines.filter(fine => fine.form === form);
    
    if (formFines.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#999;">No fines recorded</td></tr>';
        return;
    }
    
    formFines.forEach((fine, index) => {
        const row = document.createElement('tr');
        const statusClass = `status-badge ${fine.status}`;
        
        row.innerHTML = `
            <td>${fine.rollNo}</td>
            <td>${fine.studentName}</td>
            <td>${FINE_TYPES[fine.type]?.label || 'Other'}</td>
            <td>₹${fine.amount}</td>
            <td>${fine.reason}</td>
            <td>${fine.date}</td>
            <td><span class="${statusClass}">${fine.status}</span></td>
            <td>
                <button class="btn-secondary" style="padding:6px 10px;font-size:12px;" onclick="updateFineStatus('${fine.id}')">Update</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function recordFine() {
    const rollNo = document.getElementById('modalFineStudent').value;
    const student = appState.students.find(s => s.rollNo === rollNo);
    const type = document.getElementById('modalFineType').value;
    const amount = parseInt(document.getElementById('modalFineAmount').value) || 0;
    const reason = document.getElementById('modalFineReason').value.trim();
    const date = document.getElementById('modalFineDate').value;
    
    if (!rollNo || !type || !amount || !reason || !date) {
        showToast('Please fill all fields', 'warning');
        return;
    }
    
    const form = document.getElementById('fineForm').value;
    
    const fine = {
        id: Date.now().toString(),
        form: form,
        rollNo: rollNo,
        studentName: student?.name || 'Unknown',
        type: type,
        amount: amount,
        reason: reason,
        date: date,
        status: 'pending'
    };
    
    appState.fines.push(fine);
    saveFinesData();
    renderFinesTable();
    closeAddFineModal();
    showToast('Fine recorded successfully!', 'success');
}

function updateFineStatus(fineId) {
    const fine = appState.fines.find(f => f.id === fineId);
    if (!fine) return;
    
    const statuses = ['pending', 'paid', 'waived'];
    const currentIndex = statuses.indexOf(fine.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    fine.status = nextStatus;
    saveFinesData();
    renderFinesTable();
    showToast(`Fine status updated to ${nextStatus}`, 'success');
}

// ========== STATISTICS & CHARTS ==========
function updateStatistics() {
    const date = new Date().toISOString().split('T')[0];
    const form = document.getElementById('dashForm')?.value || '1';
    const semester = document.getElementById('dashSemester')?.value || 'odd';
    
    let present = 0;
    let absent = 0;
    
    appState.students.forEach(student => {
        let isPresent = false;
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.includes(`attendance_${form}_${semester}`) && key.includes(date)) {
                if (localStorage.getItem(key) === 'true' && key.includes(student.rollNo)) {
                    isPresent = true;
                    break;
                }
            }
        }
        
        if (isPresent) present++;
        else absent++;
    });
    
    const total = appState.students.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    
    const totalEl = document.getElementById('totalStudents');
    const presentEl = document.getElementById('todayPresent');
    const absentEl = document.getElementById('todayAbsent');
    const percentEl = document.getElementById('todayPercent');
    
    if (totalEl) totalEl.textContent = total;
    if (presentEl) presentEl.textContent = present;
    if (absentEl) absentEl.textContent = absent;
    if (percentEl) percentEl.textContent = percentage + '%';
}

function initializeCharts() {
    // Attendance Trend Chart
    const ctxAttendance = document.getElementById('attendanceChart');
    if (ctxAttendance && !appState.charts.attendance) {
        try {
            appState.charts.attendance = new Chart(ctxAttendance, {
                type: 'line',
                data: {
                    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                    datasets: [{
                        label: 'Attendance %',
                        data: [85, 88, 82, 90, 87, 84],
                        borderColor: '#4F46E5',
                        backgroundColor: 'rgba(79, 70, 229, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 5,
                        pointBackgroundColor: '#4F46E5',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                color: '#9CA3AF'
                            },
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            }
                        },
                        x: {
                            ticks: {
                                color: '#9CA3AF'
                            },
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Chart error:', e);
        }
    }
    
    // Section Wise Chart
    const ctxSection = document.getElementById('sectionChart');
    if (ctxSection && !appState.charts.section) {
        try {
            appState.charts.section = new Chart(ctxSection, {
                type: 'doughnut',
                data: {
                    labels: ['Section A', 'Section B', 'Section C'],
                    datasets: [{
                        data: [28, 32, 30],
                        backgroundColor: ['#4F46E5', '#10B981', '#F59E0B'],
                        borderColor: '#0F172A',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                color: '#E5E7EB',
                                padding: 15,
                                font: { size: 12 }
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Section Chart error:', e);
        }
    }
}

// ========== REPORTS ==========
function refreshReports() {
    const form = document.getElementById('reportForm')?.value || '1';
    const semester = document.getElementById('reportSemester')?.value || 'odd';
    
    let totalSessions = 0;
    let studentReport = {};
    
    // Initialize student report
    appState.students.forEach(student => {
        studentReport[student.rollNo] = {
            name: student.name,
            present: 0,
            absent: 0
        };
    });
    
    // Count attendance records
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.includes(`attendance_${form}_${semester}`)) {
            keys.push(key);
        }
    }
    
    // Count unique sessions
    const dates = new Set();
    keys.forEach(key => {
        const parts = key.split('_');
        if (parts.length >= 6) {
            const date = parts[4];
            dates.add(date);
            
            // Extract roll no and status
            const rollNo = parts[5];
            const value = localStorage.getItem(key);
            
            if (studentReport[rollNo]) {
                if (value === 'true') {
                    studentReport[rollNo].present++;
                } else {
                    studentReport[rollNo].absent++;
                }
            }
        }
    });
    
    totalSessions = dates.size;
    
    // Render report
    const container = document.getElementById('reportContainer');
    if (!container) return;
    
    let html = `
        <div class="report-summary">
            <div class="report-summary-card">
                <div class="report-summary-label">Total Sessions</div>
                <div class="report-summary-value">${totalSessions}</div>
            </div>
            <div class="report-summary-card">
                <div class="report-summary-label">Total Students</div>
                <div class="report-summary-value">${appState.students.length}</div>
            </div>
            <div class="report-summary-card">
                <div class="report-summary-label">Average Attendance</div>
                <div class="report-summary-value">${calculateAverageAttendance(studentReport, totalSessions)}%</div>
            </div>
        </div>
        <table class="report-table" style="margin-top:24px;">
            <thead>
                <tr>
                    <th>Roll No.</th>
                    <th>Student Name</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Percentage</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    const sorted = Object.entries(studentReport).sort((a, b) => b[1].present - a[1].present);
    
    sorted.forEach(([rollNo, record]) => {
        const total = record.present + record.absent;
        const percentage = total > 0 ? Math.round((record.present / total) * 100) : 0;
        html += `
            <tr>
                <td>${rollNo}</td>
                <td>${record.name}</td>
                <td>${record.present}</td>
                <td>${record.absent}</td>
                <td>${percentage}%</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function calculateAverageAttendance(report, sessions) {
    if (sessions === 0) return 0;
    let total = 0;
    const entries = Object.values(report);
    entries.forEach(record => {
        const sessionTotal = record.present + record.absent;
        if (sessionTotal > 0) {
            const pct = (record.present / sessionTotal) * 100;
            total += pct;
        }
    });
    return entries.length > 0 ? Math.round(total / entries.length) : 0;
}

function exportReport() {
    const form = document.getElementById('reportForm').value;
    const semester = document.getElementById('reportSemester').value;
    
    let csv = 'Roll No.,Name,Present,Absent,Percentage\n';
    
    const rows = document.querySelectorAll('.report-table tbody tr');
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        csv += `${cells[0].textContent},${cells[1].textContent},${cells[2].textContent},${cells[3].textContent},${cells[4].textContent}\n`;
    });
    
    downloadCSV(csv, `report_${form}_${semester}.csv`);
    showToast('Report exported successfully!', 'success');
}

// ========== MODALS ==========
function initializeModals() {
    // Close buttons
    document.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Add Subject Modal
    const addSubjectSave = document.getElementById('modalAddSubjectSave');
    if (addSubjectSave) {
        addSubjectSave.addEventListener('click', addNewSubject);
    }
    
    // Add Fine Modal
    const addFineSave = document.getElementById('modalAddFineSave');
    if (addFineSave) {
        addFineSave.addEventListener('click', recordFine);
    }
    
    // Close on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });
}

function openAddSubjectModal() {
    const form = document.getElementById('subForm').value || '1';
    const semester = document.getElementById('subSemester').value || 'odd';
    
    const modal = document.getElementById('addSubjectModal');
    if (modal) {
        document.getElementById('modalSubjectForm').value = form;
        document.getElementById('modalSubjectSemester').value = semester;
        modal.classList.remove('hidden');
    }
}

function closeAddSubjectModal() {
    const modal = document.getElementById('addSubjectModal');
    if (modal) modal.classList.add('hidden');
}

function addNewSubject() {
    const name = document.getElementById('modalSubjectName').value.trim();
    const code = document.getElementById('modalSubjectCode').value.trim();
    const credits = parseInt(document.getElementById('modalSubjectCredits').value) || 3;
    const type = document.getElementById('modalSubjectType').value || 'theory';
    const hours = parseInt(document.getElementById('modalSubjectHours').value) || 4;
    const form = document.getElementById('modalSubjectForm').value;
    const semester = document.getElementById('modalSubjectSemester').value;
    
    if (!name || !code) {
        showToast('Please fill required fields', 'warning');
        return;
    }
    
    const subjects = getSubjectsForFormSemester(form, semester);
    if (subjects.find(s => s.code === code)) {
        showToast('Subject code already exists', 'warning');
        return;
    }
    
    const newSubject = { name, code, credits, type, hours };
    subjects.push(newSubject);
    
    try {
        localStorage.setItem(`subjects_${form}_${semester}`, JSON.stringify(subjects));
        closeAddSubjectModal();
        renderSubjectsGrid();
        showToast('Subject added successfully!', 'success');
        
        // Clear form
        document.getElementById('modalSubjectName').value = '';
        document.getElementById('modalSubjectCode').value = '';
        document.getElementById('modalSubjectCredits').value = '3';
        document.getElementById('modalSubjectHours').value = '4';
    } catch (e) {
        showToast('Error adding subject', 'error');
    }
}

function openAddFineModal() {
    const modal = document.getElementById('addFineModal');
    if (modal) {
        populateStudentSelects();
        document.getElementById('modalFineDate').valueAsDate = new Date();
        modal.classList.remove('hidden');
    }
}

function closeAddFineModal() {
    const modal = document.getElementById('addFineModal');
    if (modal) modal.classList.add('hidden');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });
}

// ========== SETTINGS HANDLERS ==========
function handleSaveSettings() {
    appState.teacher.name = document.getElementById('settingTeacherName').value || appState.teacher.name;
    appState.teacher.department = document.getElementById('settingDepartment').value || appState.teacher.department;
    appState.teacher.email = document.getElementById('settingEmail').value || appState.teacher.email;
    appState.settings.theme = document.getElementById('settingTheme').value || 'dark';
    appState.settings.autosave = document.getElementById('settingAutosave').checked;
    appState.settings.defaultForm = document.getElementById('settingDefaultForm').value || '1';
    appState.settings.defaultSemester = document.getElementById('settingDefaultSemester').value || 'odd';
    
    saveSettingsToStorage();
    applySettings();
    showToast('Settings saved successfully!', 'success');
}

function handleResetSettings() {
    if (!confirm('Are you sure you want to reset all settings?')) return;
    
    appState.settings = {
        theme: 'dark',
        autosave: false,
        defaultForm: '1',
        defaultSemester: 'odd'
    };
    
    appState.teacher = {
        name: 'Dr. Priya Sharma',
        department: 'Computer Science Dept.',
        email: 'priya.sharma@university.edu'
    };
    
    saveSettingsToStorage();
    applySettings();
    updateSettingsUI();
    showToast('Settings reset to defaults', 'success');
}

function updateSettingsUI() {
    document.getElementById('settingTeacherName').value = appState.teacher.name;
    document.getElementById('settingDepartment').value = appState.teacher.department;
    document.getElementById('settingEmail').value = appState.teacher.email;
    document.getElementById('settingTheme').value = appState.settings.theme;
    document.getElementById('settingAutosave').checked = appState.settings.autosave;
    document.getElementById('settingDefaultForm').value = appState.settings.defaultForm;
    document.getElementById('settingDefaultSemester').value = appState.settings.defaultSemester;
}

function handleExportSettings() {
    const data = {
        settings: appState.settings,
        teacher: appState.teacher,
        students: appState.students,
        fines: appState.fines,
        exportDate: new Date().toISOString()
    };
    
    const json = JSON.stringify(data, null, 2);
    downloadFile(json, 'dashboard-settings.json', 'application/json');
    showToast('Settings exported successfully!', 'success');
}

function handleImportSettings(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (data.settings) appState.settings = data.settings;
            if (data.teacher) appState.teacher = data.teacher;
            if (data.students) appState.students = data.students;
            if (data.fines) appState.fines = data.fines;
            
            saveSettingsToStorage();
            saveFinesData();
            saveStudentsData();
            applySettings();
            updateSettingsUI();
            
            showToast('Settings imported successfully!', 'success');
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } catch (error) {
            console.error('Import error:', error);
            showToast('Error importing settings file', 'error');
        }
    };
    reader.readAsText(file);
}

// ========== UTILITY FUNCTIONS ==========
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function downloadCSV(content, filename) {
    downloadFile(content, filename, 'text/csv');
}

function downloadFile(content, filename, type) {
    try {
        const blob = new Blob([content], { type: type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    } catch (e) {
        console.error('Download error:', e);
        showToast('Error downloading file', 'error');
    }
}

// ===== Initialize on load =====
console.log('Teacher Dashboard Script Loaded');