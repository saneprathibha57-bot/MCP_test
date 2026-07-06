/* app.js */
/* Intern Management System - Frontend Controller */

// State Management
let studentsState = [];
let currentFilter = 'all'; // 'all', 'eligible', 'ineligible'
let searchQuery = '';

// DOM Elements
const studentTableBody = document.getElementById('student-table-body');
const addStudentForm = document.getElementById('add-student-form');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');
const recordCountEl = document.getElementById('record-count');
const filterBtns = document.querySelectorAll('.filter-btn');

// Stats Elements
const statTotalStudents = document.getElementById('stat-total-students');
const statEligibleStudents = document.getElementById('stat-eligible-students');
const statEligiblePercentage = document.getElementById('stat-eligible-percentage');
const statTopperName = document.getElementById('stat-topper-name');
const statTopperCgpa = document.getElementById('stat-topper-cgpa');
const statUniqueSkillsCount = document.getElementById('stat-unique-skills-count');
const uniqueSkillsList = document.getElementById('unique-skills-list');
const skillsModal = document.getElementById('skills-modal');
const toastContainer = document.getElementById('toast-container');

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    fetchDashboardData();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Submit student form
    addStudentForm.addEventListener('submit', handleAddStudent);
    
    // Real-time Search with Debounce
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        toggleClearSearchButton();
        
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch();
        }, 300);
    });

    // Clear Search
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        toggleClearSearchButton();
        performSearch();
    });

    // Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderStudents();
        });
    });
}

// Show/Hide search clear button
function toggleClearSearchButton() {
    if (searchQuery.trim().length > 0) {
        clearSearchBtn.style.display = 'flex';
    } else {
        clearSearchBtn.style.display = 'none';
    }
}

// Fetch all students & stats
async function fetchDashboardData() {
    try {
        await Promise.all([
            fetchStudents(),
            fetchStats()
        ]);
    } catch (error) {
        showToast('Error loading dashboard data', 'error');
        console.error(error);
    }
}

// Fetch Students List
async function fetchStudents() {
    try {
        let url = '/api/students';
        if (searchQuery.trim().length > 0) {
            url = `/api/students/search?name=${encodeURIComponent(searchQuery.trim())}`;
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch students');
        
        studentsState = await response.json();
        renderStudents();
    } catch (error) {
        console.error('Error fetching students:', error);
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i data-lucide="alert-triangle" style="color: var(--accent-red)"></i>
                    <p>Failed to load intern reports. Please check backend connection.</p>
                </td>
            </tr>
        `;
        lucide.createIcons();
    }
}

// Fetch Stats summary
async function fetchStats() {
    try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        
        const stats = await response.json();
        
        // Update stats widgets
        statTotalStudents.textContent = stats.total_students;
        statEligibleStudents.textContent = stats.eligible_count;
        
        // Calculate percentage of eligible students
        const percent = stats.total_students > 0 
            ? Math.round((stats.eligible_count / stats.total_students) * 100) 
            : 0;
        statEligiblePercentage.textContent = `${percent}% of total`;
        
        // Update topper widget
        if (stats.topper) {
            statTopperName.textContent = stats.topper.name;
            statTopperCgpa.textContent = `CGPA: ${stats.topper.cgpa.toFixed(2)}`;
            statTopperName.title = `Topper: ${stats.topper.name} (${stats.topper.role})`;
        } else {
            statTopperName.textContent = 'None';
            statTopperCgpa.textContent = 'CGPA: N/A';
        }
        
        // Update unique skills count
        statUniqueSkillsCount.textContent = stats.unique_skills.length;
        
        // Render unique skills in modal body
        renderUniqueSkillsList(stats.unique_skills);
        
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
}

// Perform search
function performSearch() {
    fetchStudents();
}

// Render dynamic table rows based on state & filter
function renderStudents() {
    // Apply filters
    let filteredStudents = studentsState;
    if (currentFilter === 'eligible') {
        filteredStudents = studentsState.filter(s => s.eligible);
    } else if (currentFilter === 'ineligible') {
        filteredStudents = studentsState.filter(s => !s.eligible);
    }
    
    // Update Record Count Label
    recordCountEl.textContent = `Showing ${filteredStudents.length} of ${studentsState.length} students`;
    
    if (filteredStudents.length === 0) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i data-lucide="folder-open"></i>
                    <p>No student reports found matching the criteria.</p>
                </td>
            </tr>
        `;
        lucide.createIcons();
        return;
    }
    
    // Populate table rows
    studentTableBody.innerHTML = filteredStudents.map(student => {
        const eligibilityClass = student.eligible ? 'eligible' : 'ineligible';
        const eligibilityIcon = student.eligible ? 'check-circle-2' : 'alert-circle';
        const eligibilityLabel = student.eligible ? 'Placement Ready' : 'Not Eligible';
        
        // Determine detailed tooltip based on eligibility criteria
        let tooltipText = 'Eligible for placement (CGPA >= 7.0 and knows Python)';
        if (!student.eligible) {
            const lowCgpa = student.cgpa < 7.0;
            const knowsPython = student.skills.some(s => s.toLowerCase() === 'python');
            
            if (lowCgpa && !knowsPython) {
                tooltipText = 'Ineligible: CGPA is below 7.0 AND Python skill is missing';
            } else if (lowCgpa) {
                tooltipText = 'Ineligible: CGPA is below 7.0';
            } else if (!knowsPython) {
                tooltipText = 'Ineligible: Python skill is missing';
            }
        }
        
        // Generate Projects HTML tags
        const projectsHtml = student.projects.length > 0 
            ? student.projects.map(p => `<span class="tag project-tag">${escapeHTML(p)}</span>`).join('')
            : '<span class="text-muted" style="font-size: 0.75rem;">None</span>';
            
        // Generate Skills HTML tags
        const skillsHtml = student.skills.length > 0 
            ? student.skills.map(s => `<span class="tag skill-tag">${escapeHTML(s)}</span>`).join('')
            : '<span class="text-muted" style="font-size: 0.75rem;">None</span>';

        return `
            <tr id="student-row-${student.id}">
                <td>
                    <span class="student-id">#${student.id}</span>
                </td>
                <td>
                    <div class="student-meta">
                        <span class="student-name">${escapeHTML(student.name)}</span>
                    </div>
                </td>
                <td>
                    <span class="role-target">${escapeHTML(student.role)}</span>
                </td>
                <td>
                    <span class="cgpa-val">${student.cgpa.toFixed(2)}</span>
                </td>
                <td>
                    <div class="tag-container">${projectsHtml}</div>
                </td>
                <td>
                    <div class="tag-container">${skillsHtml}</div>
                </td>
                <td>
                    <span class="status-badge ${eligibilityClass}" data-tooltip="${tooltipText}">
                        <i data-lucide="${eligibilityIcon}"></i>
                        ${eligibilityLabel}
                    </span>
                </td>
                <td class="actions-col">
                    <button class="delete-btn" onclick="confirmDeleteStudent(${student.id}, '${escapeJS(student.name)}')" title="Delete Profile">
                        <i data-lucide="trash-2"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    // Create icons for newly generated Lucide markers
    lucide.createIcons();
}

// Render unique skills tags in modal
function renderUniqueSkillsList(skills) {
    if (!skills || skills.length === 0) {
        uniqueSkillsList.innerHTML = '<p class="text-muted">No tech skills registered yet.</p>';
        return;
    }
    
    uniqueSkillsList.innerHTML = skills.map(skill => {
        // Highlight Python since it's the core eligibility requirement
        const isPython = skill.toLowerCase() === 'python';
        const colorStyle = isPython ? 'background: rgba(16, 185, 129, 0.15); color: var(--accent-green); border-color: var(--accent-green); font-weight: 600;' : '';
        return `
            <span class="tag skill-tag" style="font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 6px; ${colorStyle}">
                ${escapeHTML(skill)}
            </span>
        `;
    }).join('');
}

// Add Student Handler
async function handleAddStudent(e) {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submit-btn');
    
    const nameVal = document.getElementById('student-name').value;
    const roleVal = document.getElementById('student-role').value;
    const cgpaVal = parseFloat(document.getElementById('student-cgpa').value);
    
    // Parse comma-separated inputs
    const projectsRaw = document.getElementById('student-projects').value;
    const skillsRaw = document.getElementById('student-skills').value;
    
    const projectsVal = projectsRaw.split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0);
        
    const skillsVal = skillsRaw.split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    if (skillsVal.length === 0) {
        showToast('Please add at least one tech skill.', 'error');
        return;
    }
    
    // Disable submit button during fetch
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loader-spinner" style="width: 14px; height: 14px; margin: 0; display: inline-block; vertical-align: middle;"></span> Registering...';
    
    try {
        const response = await fetch('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: nameVal,
                role: roleVal,
                cgpa: cgpaVal,
                projects: projectsVal,
                skills: skillsVal
            })
        });
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.detail || 'Failed to add student');
        }
        
        showToast(`Student profile for "${nameVal}" created!`, 'success');
        addStudentForm.reset();
        fetchDashboardData();
        
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i data-lucide="plus-circle"></i> Register Profile';
        lucide.createIcons();
    }
}

// Delete Confirmation
function confirmDeleteStudent(id, name) {
    if (confirm(`Are you sure you want to delete the student profile for "${name}" (ID: #${id})?`)) {
        deleteStudent(id);
    }
}

// Delete student API call
async function deleteStudent(id) {
    try {
        const response = await fetch(`/api/students/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete student');
        
        showToast(`Student profile #${id} deleted successfully.`, 'success');
        fetchDashboardData();
        
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    }
}

// Skills Modal Toggles
function openSkillsModal() {
    skillsModal.classList.add('open');
}

function closeSkillsModal() {
    skillsModal.classList.remove('open');
}

// Close modal clicking outside the card
skillsModal.addEventListener('click', (e) => {
    if (e.target === skillsModal) {
        closeSkillsModal();
    }
});

// Toast System
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 'alert-triangle';
    
    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    lucide.createIcons();
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'toast-out 0.3s forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}

// HTML Escaping Utility
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// JS String Escaping Utility
function escapeJS(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}
