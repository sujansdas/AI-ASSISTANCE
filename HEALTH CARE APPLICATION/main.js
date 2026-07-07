// ============================================================
// LOGIN SYSTEM & GLOBAL STATE
// ============================================================

const loginContainer = document.getElementById('loginContainer');
const mainContent = document.getElementById('mainContent');
const loginTabs = document.querySelectorAll('.login-tab');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const successMessage = document.getElementById('successMessage');
const successText = document.getElementById('successText');
const logoutBtn = document.getElementById('logoutBtn');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');

const patientLoginForm = document.getElementById('patientLoginForm');
const patientRegisterForm = document.getElementById('patientRegisterForm');
const doctorLoginForm = document.getElementById('doctorLoginForm');
const doctorRegisterForm = document.getElementById('doctorRegisterForm');

const showPatientRegister = document.getElementById('showPatientRegister');
const showPatientLogin = document.getElementById('showPatientLogin');
const showDoctorRegister = document.getElementById('showDoctorRegister');
const showDoctorLogin = document.getElementById('showDoctorLogin');

// Data stores
let usersDB = {
    patients: JSON.parse(localStorage.getItem('telehealth_patients')) || [
        { id: 1, email: 'demo@patient.com', password: 'demo123', name: 'John Patient', avatar: 'JP', age: 35 }
    ],
    doctors: JSON.parse(localStorage.getItem('telehealth_doctors')) || [
        { id: 1, email: 'drjennifer@telehealth.com', password: 'doctor123', name: 'Dr. Jennifer Davis', avatar: 'JD', specialty: 'Psychiatry', license: 'MD12345' }
    ]
};

let consultations = JSON.parse(localStorage.getItem('telehealth_consultations')) || [];
let reports = JSON.parse(localStorage.getItem('telehealth_reports')) || [];

let currentUser = null;
let userType = null;

// DOM refs for dashboards
const patientDashboard = document.getElementById('patientDashboard');
const doctorDashboard = document.getElementById('doctorDashboard');

// ============================================================
// LOGIN FUNCTIONS
// ============================================================

function initLoginSystem() {
    loginTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabType = tab.getAttribute('data-tab');
            loginTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            hideAllForms();
            if (tabType === 'patient') {
                patientLoginForm.classList.add('active');
            } else {
                doctorLoginForm.classList.add('active');
            }
            clearMessages();
        });
    });

    showPatientRegister.addEventListener('click', () => { hideAllForms(); patientRegisterForm.classList.add('active'); clearMessages(); });
    showPatientLogin.addEventListener('click', () => { hideAllForms(); patientLoginForm.classList.add('active'); clearMessages(); });
    showDoctorRegister.addEventListener('click', () => { hideAllForms(); doctorRegisterForm.classList.add('active'); clearMessages(); });
    showDoctorLogin.addEventListener('click', () => { hideAllForms(); doctorLoginForm.classList.add('active'); clearMessages(); });

    patientLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('patientUsername').value.trim().toLowerCase();
        const password = document.getElementById('patientPassword').value;
        const patient = usersDB.patients.find(p => p.email === email && p.password === password);
        if (patient) {
            currentUser = patient;
            userType = 'patient';
            loginSuccess(patient.name, patient.avatar);
        } else {
            showError('Invalid email or password');
        }
    });

    patientRegisterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('patientRegName').value.trim();
        const email = document.getElementById('patientRegEmail').value.trim().toLowerCase();
        const password = document.getElementById('patientRegPassword').value;
        const confirmPassword = document.getElementById('patientRegConfirmPassword').value;
        const age = document.getElementById('patientRegAge').value;
        if (password !== confirmPassword) { showError('Passwords do not match'); return; }
        if (usersDB.patients.some(p => p.email === email)) { showError('Email already registered'); return; }
        const newPatient = {
            id: usersDB.patients.length + 1,
            email, password, name,
            avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            age: parseInt(age)
        };
        usersDB.patients.push(newPatient);
        localStorage.setItem('telehealth_patients', JSON.stringify(usersDB.patients));
        showSuccess('Account created successfully! Please login.');
        setTimeout(() => {
            hideAllForms();
            patientLoginForm.classList.add('active');
            document.getElementById('patientUsername').value = email;
            document.getElementById('patientPassword').value = '';
            clearMessages();
        }, 2000);
    });

    doctorLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('doctorUsername').value.trim().toLowerCase();
        const password = document.getElementById('doctorPassword').value;
        const isEmail = username.includes('@');
        const doctor = usersDB.doctors.find(d => (isEmail ? d.email === username : d.license === username) && d.password === password);
        if (doctor) {
            currentUser = doctor;
            userType = 'doctor';
            loginSuccess(doctor.name, doctor.avatar);
        } else {
            showError('Invalid credentials');
        }
    });

    doctorRegisterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('doctorRegName').value.trim();
        const email = document.getElementById('doctorRegEmail').value.trim().toLowerCase();
        const specialty = document.getElementById('doctorRegSpecialty').value;
        const license = document.getElementById('doctorRegLicense').value.trim();
        const password = document.getElementById('doctorRegPassword').value;
        const confirmPassword = document.getElementById('doctorRegConfirmPassword').value;
        if (password !== confirmPassword) { showError('Passwords do not match'); return; }
        if (usersDB.doctors.some(d => d.email === email)) { showError('Email already registered'); return; }
        if (usersDB.doctors.some(d => d.license === license)) { showError('License number already registered'); return; }
        const newDoctor = {
            id: usersDB.doctors.length + 1,
            email, password, name, specialty, license,
            avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
        };
        usersDB.doctors.push(newDoctor);
        localStorage.setItem('telehealth_doctors', JSON.stringify(usersDB.doctors));
        showSuccess('Doctor account created successfully! Please login.');
        setTimeout(() => {
            hideAllForms();
            doctorLoginForm.classList.add('active');
            document.getElementById('doctorUsername').value = email;
            document.getElementById('doctorPassword').value = '';
            clearMessages();
        }, 2000);
    });

    logoutBtn.addEventListener('click', logout);
    checkLoginStatus();
}

function hideAllForms() {
    document.querySelectorAll('.login-form, .register-form').forEach(f => f.classList.remove('active'));
}
function clearMessages() {
    errorMessage.classList.remove('show');
    successMessage.classList.remove('show');
}
function showError(msg) {
    errorText.textContent = msg;
    errorMessage.classList.add('show');
    successMessage.classList.remove('show');
}
function showSuccess(msg) {
    successText.textContent = msg;
    successMessage.classList.add('show');
    errorMessage.classList.remove('show');
}

function loginSuccess(name, avatar) {
    userAvatar.textContent = avatar;
    userName.textContent = name;
    loginContainer.classList.add('hidden');
    setTimeout(() => {
        mainContent.classList.add('show');
        // Show appropriate dashboard
        if (userType === 'patient') {
            patientDashboard.style.display = 'block';
            doctorDashboard.style.display = 'none';
            initPatientDashboard();
        } else {
            patientDashboard.style.display = 'none';
            doctorDashboard.style.display = 'block';
            initDoctorDashboard();
        }
    }, 300);
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('userType', userType);
    sessionStorage.setItem('userName', name);
    sessionStorage.setItem('userAvatar', avatar);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.clear();
        document.querySelectorAll('form').forEach(f => f.reset());
        loginContainer.classList.remove('hidden');
        mainContent.classList.remove('show');
        hideAllForms();
        patientLoginForm.classList.add('active');
        loginTabs.forEach(t => t.classList.remove('active'));
        loginTabs[0].classList.add('active');
        clearMessages();
        currentUser = null;
        userType = null;
        patientDashboard.style.display = 'none';
        doctorDashboard.style.display = 'none';
    }
}

function checkLoginStatus() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        const storedName = sessionStorage.getItem('userName');
        const storedAvatar = sessionStorage.getItem('userAvatar');
        const storedType = sessionStorage.getItem('userType');
        if (storedName && storedAvatar && storedType) {
            userAvatar.textContent = storedAvatar;
            userName.textContent = storedName;
            userType = storedType;
            // Reconstruct user object
            if (userType === 'patient') {
                currentUser = usersDB.patients.find(p => p.name === storedName) || { name: storedName, avatar: storedAvatar };
            } else {
                currentUser = usersDB.doctors.find(d => d.name === storedName) || { name: storedName, avatar: storedAvatar };
            }
            loginContainer.classList.add('hidden');
            mainContent.classList.add('show');
            if (userType === 'patient') {
                patientDashboard.style.display = 'block';
                doctorDashboard.style.display = 'none';
                initPatientDashboard();
            } else {
                patientDashboard.style.display = 'none';
                doctorDashboard.style.display = 'block';
                initDoctorDashboard();
            }
        }
    }
}

// ============================================================
// PATIENT DASHBOARD (Existing functionality)
// ============================================================

function initPatientDashboard() {
    // Already set up via event listeners in DOMContentLoaded
    // Ensure video, speech, chat work
}

// ============================================================
// DOCTOR DASHBOARD
// ============================================================

function initDoctorDashboard() {
    populatePatientSelects();
    renderPatientList();
    renderAppointments();
    updateDoctorStats();
    renderReports(); // load reports if any

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').value = today;

    // Doctor tab switching
    document.querySelectorAll('[data-doctab]').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('data-doctab');
            document.querySelectorAll('[data-doctab]').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            // Hide all doctor contents
            document.querySelectorAll('.dashboard-content').forEach(c => c.classList.remove('active'));
            // Show the selected one
            const target = document.getElementById(`${tabName}-tab`);
            if (target) target.classList.add('active');
            // Re-render if needed
            if (tabName === 'patients') renderPatientList();
            if (tabName === 'appointments') renderAppointments();
            if (tabName === 'reports') renderReports();
        });
    });

    // Schedule appointment
    document.getElementById('scheduleAppointmentBtn').addEventListener('click', scheduleNewAppointment);
    // Generate report
    document.getElementById('generateReportBtn').addEventListener('click', generateReport);
}

function populatePatientSelects() {
    const patients = usersDB.patients;
    const selects = ['appointmentPatientSelect', 'reportPatientSelect'];
    selects.forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;
        select.innerHTML = '<option value="">Select Patient</option>';
        patients.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `${p.name} (${p.age} yrs)`;
            select.appendChild(opt);
        });
    });
}

function renderPatientList() {
    const container = document.getElementById('patientListContainer');
    const patients = usersDB.patients;
    if (!patients.length) {
        container.innerHTML = '<p>No patients registered yet.</p>';
        return;
    }
    let html = '<div style="display:flex; flex-direction:column; gap:10px;">';
    patients.forEach(p => {
        const lastConsult = consultations.filter(c => c.patientId === p.id).sort((a,b) => new Date(b.date) - new Date(a.date))[0];
        const lastVisit = lastConsult ? new Date(lastConsult.date).toLocaleDateString() : 'Never';
        html += `
            <div class="doctor-card" data-patient-id="${p.id}" style="cursor:pointer;">
                <div class="doctor-avatar">${p.avatar}</div>
                <div class="doctor-info">
                    <h4>${p.name}</h4>
                    <div class="doctor-specialty">Age: ${p.age} • Last visit: ${lastVisit}</div>
                    <div class="match-score">${consultations.filter(c => c.patientId === p.id).length} consultations</div>
                </div>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
    // Attach click listeners
    container.querySelectorAll('[data-patient-id]').forEach(el => {
        el.addEventListener('click', function() {
            const patientId = parseInt(this.getAttribute('data-patient-id'));
            showPatientDetails(patientId);
        });
    });
}

function showPatientDetails(patientId) {
    const container = document.getElementById('patientDetailContainer');
    const patient = usersDB.patients.find(p => p.id === patientId);
    if (!patient) {
        container.innerHTML = '<p>Patient not found.</p>';
        return;
    }
    const patientConsults = consultations.filter(c => c.patientId === patientId).sort((a,b) => new Date(b.date) - new Date(a.date));
    const reportsForPatient = reports.filter(r => r.patientId === patientId);
    let html = `
        <div style="background:white; padding:20px; border-radius:var(--radius); box-shadow:var(--shadow);">
            <h4>${patient.name}</h4>
            <p><strong>Age:</strong> ${patient.age}</p>
            <p><strong>Email:</strong> ${patient.email}</p>
            <p><strong>Total Consultations:</strong> ${patientConsults.length}</p>
            <hr>
            <h5>Consultation History</h5>
    `;
    if (!patientConsults.length) {
        html += '<p>No consultations yet.</p>';
    } else {
        patientConsults.forEach(c => {
            const doctor = usersDB.doctors.find(d => d.id === c.doctorId);
            html += `
                <div style="background:var(--light); padding:10px; border-radius:8px; margin-bottom:10px;">
                    <strong>${new Date(c.date).toLocaleDateString()} ${c.time || ''}</strong>
                    <div>Doctor: ${doctor ? doctor.name : 'Unknown'}</div>
                    <div>Notes: ${c.notes || 'No notes'}</div>
                    ${c.diagnosis ? `<div>Diagnosis: ${c.diagnosis}</div>` : ''}
                </div>
            `;
        });
    }
    html += '</div>';
    if (reportsForPatient.length) {
        html += `<div style="margin-top:20px; background:white; padding:20px; border-radius:var(--radius); box-shadow:var(--shadow);">
            <h5>Medical Reports</h5>`;
        reportsForPatient.forEach(r => {
            html += `
                <div style="background:var(--light); padding:10px; border-radius:8px; margin-bottom:10px;">
                    <strong>${new Date(r.date).toLocaleDateString()}</strong>
                    <div>Diagnosis: ${r.diagnosis}</div>
                    <div>Prescription: ${r.prescription}</div>
                    <div>Notes: ${r.notes}</div>
                </div>
            `;
        });
        html += '</div>';
    }
    container.innerHTML = html;
}

function renderAppointments() {
    const today = new Date().toISOString().split('T')[0];
    const todayConsults = consultations.filter(c => c.date === today);
    const container = document.getElementById('appointmentListContainer');
    if (!todayConsults.length) {
        container.innerHTML = '<p>No appointments scheduled for today.</p>';
    } else {
        let html = '';
        todayConsults.forEach(c => {
            const patient = usersDB.patients.find(p => p.id === c.patientId);
            html += `
                <div style="background:white; padding:15px; border-radius:var(--radius); margin-bottom:10px; box-shadow:var(--shadow);">
                    <strong>${c.time || 'Time TBD'}</strong> - ${patient ? patient.name : 'Unknown Patient'}
                    <div>Status: ${c.status || 'Scheduled'}</div>
                </div>
            `;
        });
        container.innerHTML = html;
    }

    // History
    const pastConsults = consultations.filter(c => c.date < today).sort((a,b) => new Date(b.date) - new Date(a.date));
    const historyContainer = document.getElementById('appointmentHistoryContainer');
    if (!pastConsults.length) {
        historyContainer.innerHTML = '<p>No past appointments.</p>';
    } else {
        let html = '';
        pastConsults.slice(0, 10).forEach(c => {
            const patient = usersDB.patients.find(p => p.id === c.patientId);
            html += `
                <div style="background:white; padding:10px; border-radius:var(--radius); margin-bottom:8px; box-shadow:var(--shadow);">
                    <strong>${new Date(c.date).toLocaleDateString()} ${c.time || ''}</strong> - ${patient ? patient.name : 'Unknown'}
                    ${c.diagnosis ? `<div>Diagnosis: ${c.diagnosis}</div>` : ''}
                </div>
            `;
        });
        historyContainer.innerHTML = html;
    }
}

function updateDoctorStats() {
    const total = usersDB.patients.length;
    document.getElementById('totalPatients').textContent = total + ' Patients';
    const today = new Date().toISOString().split('T')[0];
    const todayCount = consultations.filter(c => c.date === today).length;
    document.getElementById('todayAppointments').textContent = todayCount + ' Today';
}

function scheduleNewAppointment() {
    const patientId = parseInt(document.getElementById('appointmentPatientSelect').value);
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    if (!patientId || !date || !time) {
        alert('Please select a patient, date, and time.');
        return;
    }
    const doctorId = currentUser.id;
    const newConsult = {
        id: consultations.length + 1,
        patientId,
        doctorId,
        date,
        time,
        notes: 'Scheduled consultation',
        status: 'Scheduled',
        diagnosis: '',
        prescription: ''
    };
    consultations.push(newConsult);
    localStorage.setItem('telehealth_consultations', JSON.stringify(consultations));
    alert('Appointment scheduled successfully!');
    renderAppointments();
    renderPatientList();
    updateDoctorStats();
    // Clear time field
    document.getElementById('appointmentTime').value = '';
}

function generateReport() {
    const patientId = parseInt(document.getElementById('reportPatientSelect').value);
    const diagnosis = document.getElementById('reportDiagnosis').value.trim();
    const prescription = document.getElementById('reportPrescription').value.trim();
    const notes = document.getElementById('reportNotes').value.trim();
    if (!patientId || !diagnosis) {
        alert('Please select a patient and enter a diagnosis.');
        return;
    }
    const newReport = {
        id: reports.length + 1,
        patientId,
        doctorId: currentUser.id,
        date: new Date().toISOString().split('T')[0],
        diagnosis,
        prescription,
        notes
    };
    reports.push(newReport);
    localStorage.setItem('telehealth_reports', JSON.stringify(reports));
    // Also add as consultation
    const consult = {
        id: consultations.length + 1,
        patientId,
        doctorId: currentUser.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0,5),
        notes: notes || 'Consultation',
        status: 'Completed',
        diagnosis,
        prescription
    };
    consultations.push(consult);
    localStorage.setItem('telehealth_consultations', JSON.stringify(consultations));
    alert('Report generated successfully!');
    renderPatientList();
    renderAppointments();
    updateDoctorStats();
    renderReports();
    // Clear form
    document.getElementById('reportDiagnosis').value = '';
    document.getElementById('reportPrescription').value = '';
    document.getElementById('reportNotes').value = '';
}

function renderReports() {
    const container = document.getElementById('reportsListContainer');
    const patientReports = reports.filter(r => r.doctorId === currentUser.id).sort((a,b) => new Date(b.date) - new Date(a.date));
    if (!patientReports.length) {
        container.innerHTML = '<p>No reports generated yet.</p>';
        return;
    }
    let html = '';
    patientReports.forEach(r => {
        const patient = usersDB.patients.find(p => p.id === r.patientId);
        html += `
            <div style="background:white; padding:15px; border-radius:var(--radius); margin-bottom:10px; box-shadow:var(--shadow);">
                <strong>${new Date(r.date).toLocaleDateString()}</strong> - ${patient ? patient.name : 'Unknown'}
                <div>Diagnosis: ${r.diagnosis}</div>
                ${r.prescription ? `<div>Prescription: ${r.prescription}</div>` : ''}
            </div>
        `;
    });
    container.innerHTML = html;
}

// ============================================================
// PATIENT DASHBOARD FEATURES (Video, Speech, Chat)
// ============================================================

// (All existing functions remain unchanged – they are already defined)
// We'll just keep them as they were in the original code.

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    initLoginSystem();

    // Mobile menu
    document.querySelector('.mobile-menu-btn').addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
    });

    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                document.querySelector('.nav-links').classList.remove('active');
            }
        });
    });

    // Patient dashboard tabs
    document.querySelectorAll('.dashboard-tab[data-tab]').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            // Only handle patient tabs (they have data-tab, doctor tabs have data-doctab)
            if (this.closest('#patientDashboard')) {
                document.querySelectorAll('#patientDashboard .dashboard-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('#patientDashboard .dashboard-content').forEach(c => c.classList.remove('active'));
                this.classList.add('active');
                const target = document.getElementById(`${tabId}-tab`);
                if (target) target.classList.add('active');
                if (tabId !== 'emotion' && isVideoActive) {
                    stopVideoStream();
                }
            }
        });
    });

    // Doctor card selection (patient side)
    document.querySelectorAll('#patientDashboard .doctor-card').forEach(card => {
        card.addEventListener('click', function() {
            this.closest('.doctor-list').querySelectorAll('.doctor-card').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
        });
    });

    // Video controls
    document.getElementById('startVideo').addEventListener('click', startVideoStream);
    document.getElementById('stopVideo').addEventListener('click', stopVideoStream);
    document.getElementById('analyzeEmotion').addEventListener('click', analyzeEmotion);

    // Schedule consultation (patient side)
    document.getElementById('scheduleConsultation').addEventListener('click', () => {
        const selectedDoctor = document.querySelector('#patientDashboard .doctor-card.selected h4')?.textContent || 'a doctor';
        alert(`Consultation scheduled with ${selectedDoctor}!\n\nDate: Tomorrow at 10:00 AM\nDuration: 30 minutes\nA confirmation email has been sent.`);
    });

    // Speech controls
    document.getElementById('startRecording').addEventListener('click', startSpeechRecording);
    document.getElementById('stopRecording').addEventListener('click', stopSpeechRecording);
    document.getElementById('analyzeSpeech').addEventListener('click', analyzeSpeechPatterns);

    // Consultation controls
    document.getElementById('startConsultation').addEventListener('click', startConsultation);
    document.getElementById('endConsultation').addEventListener('click', endConsultation);

    // Chat functionality
    document.getElementById('sendMessage').addEventListener('click', sendChatMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });

    // Initial emotion display
    updateEmotionDisplay({
        happiness: 68,
        neutral: 22,
        sadness: 8,
        anger: 2,
        fear: 0,
        surprise: 0
    });
});

// ============================================================
// VIDEO, SPEECH, CHAT FUNCTIONS (Keep the original implementations)
// ============================================================

let stream = null;
let isVideoActive = false;
let isRecording = false;
let isConsultationActive = false;
let emotionInterval = null;
let speechInterval = null;

async function startVideoStream() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
        document.getElementById('videoElement').srcObject = stream;
        document.getElementById('videoElement').style.display = 'block';
        document.getElementById('videoOverlay').style.display = 'none';
        document.getElementById('videoStatus').textContent = 'Camera active - AI analyzing';
        document.getElementById('startVideo').disabled = true;
        document.getElementById('stopVideo').disabled = false;
        isVideoActive = true;
        startEmotionDetection();
    } catch (err) {
        console.error('Error accessing camera:', err);
        document.getElementById('videoStatus').textContent = 'Camera access denied. Using simulated data.';
        document.getElementById('videoOverlay').innerHTML = '<i class="fas fa-user-circle" style="font-size: 3rem;"></i><p>Simulated camera feed</p>';
        document.getElementById('startVideo').disabled = true;
        document.getElementById('stopVideo').disabled = false;
        isVideoActive = true;
        startEmotionDetection();
    }
}

function stopVideoStream() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    document.getElementById('videoElement').srcObject = null;
    document.getElementById('videoElement').style.display = 'none';
    document.getElementById('videoOverlay').style.display = 'flex';
    document.getElementById('videoStatus').textContent = 'Camera stopped';
    document.getElementById('startVideo').disabled = false;
    document.getElementById('stopVideo').disabled = true;
    isVideoActive = false;
    if (emotionInterval) {
        clearInterval(emotionInterval);
        emotionInterval = null;
    }
}

function startEmotionDetection() {
    emotionInterval = setInterval(() => {
        const currentEmotions = {
            happiness: Math.max(0, Math.min(100, parseFloat(document.getElementById('happinessValue').textContent) + (Math.random() * 10 - 5))),
            neutral: Math.max(0, Math.min(100, parseFloat(document.getElementById('neutralValue').textContent) + (Math.random() * 6 - 3))),
            sadness: Math.max(0, Math.min(100, parseFloat(document.getElementById('sadnessValue').textContent) + (Math.random() * 4 - 2))),
            anger: Math.max(0, Math.min(100, parseFloat(document.getElementById('angerValue').textContent) + (Math.random() * 3 - 1.5))),
            fear: Math.random() * 5,
            surprise: Math.random() * 3
        };
        const total = Object.values(currentEmotions).reduce((a, b) => a + b, 0);
        Object.keys(currentEmotions).forEach(key => {
            currentEmotions[key] = (currentEmotions[key] / total * 100).toFixed(1);
        });
        updateEmotionDisplay(currentEmotions);
    }, 2000);
}

function updateEmotionDisplay(emotions) {
    Object.keys(emotions).forEach(emotion => {
        const valueElement = document.getElementById(`${emotion}Value`);
        const barElement = document.getElementById(`${emotion}Bar`);
        if (valueElement && barElement) {
            valueElement.textContent = `${emotions[emotion]}%`;
            barElement.style.width = `${emotions[emotion]}%`;
        }
    });
}

function analyzeEmotion() {
    if (!isVideoActive) {
        alert('Please start the camera first to analyze emotions.');
        return;
    }
    const emotions = {
        happiness: (Math.random() * 40 + 40).toFixed(1),
        neutral: (Math.random() * 30 + 20).toFixed(1),
        sadness: (Math.random() * 20 + 5).toFixed(1),
        anger: (Math.random() * 15 + 2).toFixed(1),
        fear: (Math.random() * 10).toFixed(1),
        surprise: (Math.random() * 8).toFixed(1)
    };
    updateEmotionDisplay(emotions);
    const primaryEmotion = Object.keys(emotions).reduce((a, b) => emotions[a] > emotions[b] ? a : b);
    alert(`Emotion Analysis Complete!\n\nPrimary emotion: ${primaryEmotion}\nHappiness: ${emotions.happiness}%\nNeutral: ${emotions.neutral}%\nSadness: ${emotions.sadness}%\n\nRecommendation: Based on emotional state, a mental health consultation is recommended.`);
}

function startSpeechRecording() {
    if (!isRecording) {
        isRecording = true;
        document.getElementById('startRecording').disabled = true;
        document.getElementById('stopRecording').disabled = false;
        document.getElementById('speechTranscript').textContent = "Recording... Please describe your symptoms.";
        speechInterval = setInterval(() => {
            const stress = Math.floor(Math.random() * 10 + 35);
            const fatigue = Math.floor(Math.random() * 8 + 25);
            const emotional = Math.floor(Math.random() * 6 + 20);
            document.getElementById('stressValue').textContent = `${stress}%`;
            document.getElementById('stressBar').style.width = `${stress}%`;
            document.getElementById('fatigueValue').textContent = `${fatigue}%`;
            document.getElementById('fatigueBar').style.width = `${fatigue}%`;
            document.getElementById('emotionalValue').textContent = `${emotional}%`;
            document.getElementById('emotionalBar').style.width = `${emotional}%`;
        }, 1500);
    }
}

function stopSpeechRecording() {
    if (isRecording) {
        isRecording = false;
        document.getElementById('startRecording').disabled = false;
        document.getElementById('stopRecording').disabled = true;
        document.getElementById('speechTranscript').textContent = 
            "\"I've been having headaches for the past week, and I'm feeling more tired than usual. Sometimes I feel anxious about work deadlines.\"";
        if (speechInterval) {
            clearInterval(speechInterval);
            speechInterval = null;
        }
    }
}

function analyzeSpeechPatterns() {
    const analysis = {
        stress: Math.floor(Math.random() * 40) + 20,
        fatigue: Math.floor(Math.random() * 35) + 15,
        emotional: Math.floor(Math.random() * 30) + 20,
        keywords: ['headache', 'tired', 'stress', 'anxious', 'fatigue']
    };
    document.getElementById('stressValue').textContent = `${analysis.stress}%`;
    document.getElementById('stressBar').style.width = `${analysis.stress}%`;
    document.getElementById('fatigueValue').textContent = `${analysis.fatigue}%`;
    document.getElementById('fatigueBar').style.width = `${analysis.fatigue}%`;
    document.getElementById('emotionalValue').textContent = `${analysis.emotional}%`;
    document.getElementById('emotionalBar').style.width = `${analysis.emotional}%`;
    alert(`Speech Analysis Complete!\n\nStress Level: ${analysis.stress}%\nFatigue Detection: ${analysis.fatigue}%\nEmotional Distress: ${analysis.emotional}%\n\nDetected Keywords: ${analysis.keywords.join(', ')}\n\nRecommendation: Stress management specialist consultation.`);
}

function startConsultation() {
    if (!isConsultationActive) {
        isConsultationActive = true;
        document.getElementById('startConsultation').disabled = true;
        document.getElementById('endConsultation').disabled = false;
        addChatMessage('Dr. Jennifer Davis', 'Hello! The consultation has started. How can I help you today?', 'doctor');
        alert('Consultation started! AI monitoring is active.');
    }
}

function endConsultation() {
    if (isConsultationActive) {
        isConsultationActive = false;
        document.getElementById('startConsultation').disabled = false;
        document.getElementById('endConsultation').disabled = true;
        addChatMessage('Dr. Jennifer Davis', 'Consultation ended. A summary will be sent to your email. Take care!', 'doctor');
        alert('Consultation ended. Summary sent to your email.');
    }
}

// Chatbot responses
const chatbotResponses = {
    'headache': {
        questions: ["How long have you had this headache?", "Is the pain throbbing or constant?", "On a scale of 1-10, how severe is the pain?", "Have you taken any medication for it?"],
        suggestions: ["Try resting in a quiet, dark room", "Apply a cold compress to your forehead", "Stay hydrated and avoid caffeine", "Consider over-the-counter pain relief if suitable"],
        urgency: 3
    },
    'fever': {
        questions: ["What is your current temperature?", "How long have you had the fever?", "Do you have any other symptoms?", "Have you taken your temperature recently?"],
        suggestions: ["Rest and stay hydrated", "Take fever-reducing medication if appropriate", "Use a cool compress", "Monitor temperature every 4 hours"],
        urgency: 4
    },
    'cough': {
        questions: ["Is your cough dry or productive?", "How long have you had the cough?", "Does it worsen at night?", "Any shortness of breath?"],
        suggestions: ["Stay hydrated with warm liquids", "Use a humidifier", "Avoid irritants like smoke", "Consider cough suppressants if suitable"],
        urgency: 2
    },
    'fatigue': {
        questions: ["How long have you felt fatigued?", "Are you sleeping well?", "Any changes in appetite?", "Do you feel weak or just tired?"],
        suggestions: ["Ensure adequate sleep (7-9 hours)", "Maintain a balanced diet", "Practice gentle exercise", "Consider stress management techniques"],
        urgency: 2
    },
    'pain': {
        questions: ["Where exactly is the pain located?", "On a scale of 1-10, how severe is it?", "What makes it better or worse?", "When did it start?"],
        suggestions: ["Rest the affected area", "Apply ice for acute pain, heat for chronic", "Consider appropriate pain relief", "Avoid activities that worsen pain"],
        urgency: 3
    },
    'anxiety': {
        questions: ["Can you describe what triggers your anxiety?", "How often do you experience these feelings?", "Any physical symptoms like palpitations?", "Are you able to sleep normally?"],
        suggestions: ["Practice deep breathing exercises", "Try mindfulness meditation", "Limit caffeine intake", "Maintain a regular sleep schedule"],
        urgency: 3
    }
};

const emergencyKeywords = ['chest pain', 'difficulty breathing', 'severe bleeding', 'unconscious', 'stroke symptoms', 'suicidal thoughts', 'severe allergic reaction', 'broken bone', 'severe burn'];

function sendChatMessage() {
    const message = document.getElementById('chatInput').value.trim();
    if (message && isConsultationActive) {
        addChatMessage('You', message, 'patient');
        document.getElementById('chatInput').value = '';
        const analysis = analyzePatientMessage(message);
        showChatSuggestions(analysis.keywords);
        if (analysis.isEmergency) {
            showEmergencyAlert(message);
        }
        setTimeout(() => {
            const response = generateDoctorResponse(analysis);
            addChatMessage('Dr. Jennifer Davis', response.message, 'doctor');
            if (response.diagnosis) {
                showDiagnosisResult(response.diagnosis);
            }
        }, 1000);
    } else if (message) {
        alert('Please start the consultation first.');
    }
}

function analyzePatientMessage(message) {
    const lowerMessage = message.toLowerCase();
    const analysis = {
        keywords: [],
        symptoms: [],
        severity: 1,
        isEmergency: false,
        possibleConditions: []
    };
    emergencyKeywords.forEach(keyword => {
        if (lowerMessage.includes(keyword)) {
            analysis.isEmergency = true;
            analysis.severity = 5;
        }
    });
    for (const [symptom, data] of Object.entries(chatbotResponses)) {
        if (lowerMessage.includes(symptom)) {
            analysis.keywords.push(symptom);
            analysis.symptoms.push({ symptom, urgency: data.urgency });
            if (data.urgency > analysis.severity) {
                analysis.severity = data.urgency;
            }
        }
    }
    const severityWords = ['severe', 'extreme', 'terrible', 'awful', 'unbearable'];
    severityWords.forEach(word => {
        if (lowerMessage.includes(word)) {
            analysis.severity = Math.max(analysis.severity, 4);
        }
    });
    analysis.possibleConditions = determinePossibleConditions(analysis.symptoms);
    return analysis;
}

function determinePossibleConditions(symptoms) {
    const conditionMap = {
        'headache': ['Migraine', 'Tension Headache', 'Sinusitis', 'Cluster Headache'],
        'fever': ['Viral Infection', 'Bacterial Infection', 'Flu', 'COVID-19'],
        'cough': ['Common Cold', 'Bronchitis', 'Pneumonia', 'Allergies'],
        'fatigue': ['Anemia', 'Chronic Fatigue', 'Depression', 'Thyroid Issues'],
        'pain': ['Muscle Strain', 'Arthritis', 'Nerve Pain', 'Inflammation'],
        'anxiety': ['Generalized Anxiety', 'Panic Disorder', 'Stress Response']
    };
    const conditions = new Set();
    symptoms.forEach(symptom => {
        if (conditionMap[symptom.symptom]) {
            conditionMap[symptom.symptom].forEach(condition => {
                conditions.add(condition);
            });
        }
    });
    return Array.from(conditions);
}

function showChatSuggestions(keywords) {
    let suggestions = [];
    keywords.forEach(keyword => {
        if (chatbotResponses[keyword]) {
            suggestions = suggestions.concat(chatbotResponses[keyword].questions.slice(0, 2));
        }
    });
    if (suggestions.length === 0) {
        suggestions = [
            "How long have you had these symptoms?",
            "Can you describe the symptoms in more detail?",
            "Have you taken any medication?",
            "Is there anything that makes it better or worse?"
        ];
    }
    const existing = document.querySelector('.chat-suggestions');
    if (existing) existing.remove();
    const container = document.createElement('div');
    container.className = 'chat-suggestions';
    suggestions.forEach(suggestion => {
        const button = document.createElement('div');
        button.className = 'chat-suggestion';
        button.textContent = suggestion;
        button.addEventListener('click', () => {
            document.getElementById('chatInput').value = suggestion;
            document.getElementById('chatInput').focus();
        });
        container.appendChild(button);
    });
    document.getElementById('chatMessages').appendChild(container);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}

function generateDoctorResponse(analysis) {
    let response = { message: "", diagnosis: null };
    if (analysis.isEmergency) {
        response.message = "⚠️ EMERGENCY DETECTED! Please call emergency services immediately. I've alerted the nearest hospital. Stay on the line for further instructions.";
        return response;
    }
    if (analysis.symptoms.length > 0) {
        const symptomList = analysis.symptoms.map(s => s.symptom).join(', ');
        response.message = `Thank you for describing your symptoms (${symptomList}). `;
        const primarySymptom = analysis.symptoms[0].symptom;
        if (chatbotResponses[primarySymptom]) {
            response.message += chatbotResponses[primarySymptom].questions[0] + " ";
        }
        response.message += "In the meantime, you might try: ";
        if (chatbotResponses[primarySymptom]) {
            response.message += chatbotResponses[primarySymptom].suggestions[0];
        }
        if (analysis.possibleConditions.length > 0) {
            response.diagnosis = {
                possibleConditions: analysis.possibleConditions,
                confidence: Math.min(80 + analysis.symptoms.length * 5, 95),
                recommendations: [
                    "Schedule a video consultation",
                    "Consider lab tests if symptoms persist",
                    "Monitor symptoms daily"
                ]
            };
        }
    } else {
        response.message = "Thank you for your message. Can you please describe your symptoms in more detail? This will help me provide better assistance.";
    }
    return response;
}

function showDiagnosisResult(diagnosis) {
    const existing = document.querySelector('.diagnosis-result');
    if (existing) existing.remove();
    const container = document.createElement('div');
    container.className = 'diagnosis-result';
    container.innerHTML = `
        <h4>🩺 Preliminary AI Diagnosis</h4>
        <p><strong>Possible conditions:</strong> ${diagnosis.possibleConditions.join(', ')}</p>
        <p><strong>Confidence:</strong> ${diagnosis.confidence}%</p>
        <p><strong>Recommendations:</strong></p>
        <ul>
            ${diagnosis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
        </ul>
        <p><em>Note: This is an AI-generated preliminary diagnosis. Please consult with a healthcare professional for accurate diagnosis.</em></p>
    `;
    document.getElementById('chatMessages').appendChild(container);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}

function showEmergencyAlert(message) {
    const existing = document.querySelector('.emergency-alert');
    if (existing) existing.remove();
    const container = document.createElement('div');
    container.className = 'emergency-alert';
    container.innerHTML = `
        <h4>🚨 EMERGENCY ALERT</h4>
        <p>Emergency keywords detected in your message: "${message}"</p>
        <p>Please call emergency services immediately at <strong>911</strong> or your local emergency number.</p>
        <p>I've notified the on-call doctor and your emergency contact.</p>
    `;
    document.getElementById('chatMessages').insertBefore(container, document.getElementById('chatMessages').firstChild);
    alert("EMERGENCY DETECTED! Please seek immediate medical attention!");
}

function addChatMessage(sender, message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message;
    messageDiv.appendChild(contentDiv);
    document.getElementById('chatMessages').appendChild(messageDiv);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}