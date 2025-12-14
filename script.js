// Data Storage
class CourseTracker {
    constructor() {
        this.courses = this.loadData('courses') || [];
        this.logs = this.loadData('logs') || [];
        this.selectedPhotos = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
        this.setDefaultDate();
        this.loadDarkMode();
        this.createPhotoModal();
    }

    // Local Storage Methods
    loadData(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving data:', error);
            alert('Error saving data. Storage might be full.');
        }
    }

    // Event Listeners
    setupEventListeners() {
        document.getElementById('courseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCourse();
        });

        document.getElementById('hoursForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.logHours();
        });

        document.getElementById('filterCourse').addEventListener('change', () => {
            this.updateLogsDisplay();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('darkModeToggle').addEventListener('click', () => {
            this.toggleDarkMode();
        });

        // Quick time buttons - ADD time instead of replacing
        document.querySelectorAll('.btn-quick-time').forEach(button => {
            button.addEventListener('click', (e) => {
                const minutesToAdd = parseInt(e.target.dataset.minutes);
                const hoursInput = document.getElementById('hoursInput');
                const minutesInput = document.getElementById('minutesInput');
                
                let currentHours = parseInt(hoursInput.value) || 0;
                let currentMinutes = parseInt(minutesInput.value) || 0;
                
                // Add the minutes
                currentMinutes += minutesToAdd;
                
                // Handle overflow
                if (currentMinutes >= 60) {
                    currentHours += Math.floor(currentMinutes / 60);
                    currentMinutes = currentMinutes % 60;
                }
                
                hoursInput.value = currentHours;
                minutesInput.value = currentMinutes;
            });
        });

        // Initialize minutes input with 0
        document.getElementById('minutesInput').value = 0;

        // Photo input handler
        document.getElementById('photoInput').addEventListener('change', (e) => {
            this.handlePhotoSelection(e);
        });
    }

    // Handle Photo Selection
    handlePhotoSelection(event) {
        const files = Array.from(event.target.files);
        const preview = document.getElementById('photoPreview');
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                
                reader.onload = (e) => {
                    const photoData = {
                        name: file.name,
                        data: e.target.result,
                        id: Date.now() + Math.random()
                    };
                    
                    this.selectedPhotos.push(photoData);
                    this.updatePhotoPreview();
                };
                
                reader.readAsDataURL(file);
            }
        });
        
        // Reset input
        event.target.value = '';
    }

    // Update Photo Preview
    updatePhotoPreview() {
        const preview = document.getElementById('photoPreview');
        
        preview.innerHTML = this.selectedPhotos.map((photo, index) => `
            <div class="photo-preview-item">
                <img src="${photo.data}" alt="${photo.name}">
                <button type="button" class="photo-preview-remove" onclick="tracker.removePhoto(${index})">×</button>
            </div>
        `).join('');
    }

    // Remove Photo from Preview
    removePhoto(index) {
        this.selectedPhotos.splice(index, 1);
        this.updatePhotoPreview();
    }

    // Create Photo Modal
    createPhotoModal() {
        const modal = document.createElement('div');
        modal.id = 'photoModal';
        modal.className = 'photo-modal';
        modal.innerHTML = `
            <span class="photo-modal-close">&times;</span>
            <img class="photo-modal-content" id="modalImage">
        `;
        document.body.appendChild(modal);
        
        modal.querySelector('.photo-modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }

    // Show Photo in Modal
    showPhotoModal(photoData) {
        const modal = document.getElementById('photoModal');
        const modalImg = document.getElementById('modalImage');
        modal.classList.add('active');
        modalImg.src = photoData;
    }

    // Set today's date as default
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('dateInput').value = today;
    }

    // Convert hours and minutes to decimal hours
    timeToDecimal(hours, minutes) {
        return hours + (minutes / 60);
    }

    // Convert decimal hours to hours and minutes
    decimalToTime(decimal) {
        const hours = Math.floor(decimal);
        const minutes = Math.round((decimal - hours) * 60);
        return { hours, minutes };
    }

    // Add New Course
    addCourse() {
        const nameInput = document.getElementById('courseName');
        const codeInput = document.getElementById('courseCode');

        const course = {
            id: Date.now(),
            name: nameInput.value.trim(),
            code: codeInput.value.trim(),
            createdAt: new Date().toISOString()
        };

        this.courses.push(course);
        this.saveData('courses', this.courses);
        this.updateUI();

        // Clear form
        nameInput.value = '';
        codeInput.value = '';
        nameInput.focus();

        this.showNotification('Project added successfully!');
    }

    // Log Hours
    logHours() {
        const courseId = parseInt(document.getElementById('courseSelect').value);
        const hoursValue = parseInt(document.getElementById('hoursInput').value) || 0;
        const minutesValue = parseInt(document.getElementById('minutesInput').value) || 0;
        const date = document.getElementById('dateInput').value;
        const notes = document.getElementById('notesInput').value.trim();

        // Convert to decimal hours for storage
        const hours = this.timeToDecimal(hoursValue, minutesValue);

        if (hours <= 0) {
            alert('Please enter a valid time amount.');
            return;
        }

        const log = {
            id: Date.now(),
            courseId: courseId,
            hours: hours,
            date: date,
            notes: notes,
            photos: [...this.selectedPhotos],
            createdAt: new Date().toISOString()
        };

        this.logs.push(log);
        this.saveData('logs', this.logs);
        this.updateUI();

        // Clear form
        document.getElementById('hoursInput').value = '';
        document.getElementById('minutesInput').value = 0;
        document.getElementById('notesInput').value = '';
        this.selectedPhotos = [];
        this.updatePhotoPreview();
        this.setDefaultDate();

        // Format notification message
        const timeMsg = hoursValue > 0 && minutesValue > 0 
            ? `${hoursValue}h ${minutesValue}min` 
            : hoursValue > 0 
                ? `${hoursValue}h` 
                : `${minutesValue}min`;
        this.showNotification(`${timeMsg} logged successfully!`);
    }

    // Delete Course
    deleteCourse(courseId) {
        if (!confirm('Are you sure you want to delete this project? All logged hours will be removed.')) {
            return;
        }

        this.courses = this.courses.filter(c => c.id !== courseId);
        this.logs = this.logs.filter(l => l.courseId !== courseId);
        
        this.saveData('courses', this.courses);
        this.saveData('logs', this.logs);
        this.updateUI();

        this.showNotification('Project deleted successfully!');
    }

    // Delete Log Entry
    deleteLog(logId) {
        if (!confirm('Are you sure you want to delete this log entry?')) {
            return;
        }

        this.logs = this.logs.filter(l => l.id !== logId);
        this.saveData('logs', this.logs);
        this.updateUI();

        this.showNotification('Log entry deleted!');
    }

    // Calculate total hours for a course
    getTotalHours(courseId) {
        return this.logs
            .filter(log => log.courseId === courseId)
            .reduce((total, log) => total + log.hours, 0);
    }

    // Get course by ID
    getCourseById(courseId) {
        return this.courses.find(c => c.id === courseId);
    }

    // Update All UI Elements
    updateUI() {
        this.updateCourseSelects();
        this.updateStats();
        this.updateLogsDisplay();
        this.updateSummary();
    }

    // Update Course Dropdowns
    updateCourseSelects() {
        const courseSelect = document.getElementById('courseSelect');
        const filterSelect = document.getElementById('filterCourse');

        // Update main course select
        courseSelect.innerHTML = '<option value="">Select a project</option>';
        filterSelect.innerHTML = '<option value="">All Projects</option>';

        this.courses.forEach(course => {
            const option1 = document.createElement('option');
            option1.value = course.id;
            option1.textContent = course.code ? `${course.name} (${course.code})` : course.name;
            courseSelect.appendChild(option1);

            const option2 = option1.cloneNode(true);
            filterSelect.appendChild(option2);
        });
    }

    // Update Statistics Display
    updateStats() {
        const statsContainer = document.getElementById('statsContainer');

        if (this.courses.length === 0) {
            statsContainer.innerHTML = `
                <div class="empty-state">
                    <p>No projects added yet. Add your first project above!</p>
                </div>
            `;
            return;
        }

        const statsHTML = this.courses.map(course => {
            const totalHours = this.getTotalHours(course.id);
            const time = this.decimalToTime(totalHours);
            const timeDisplay = time.hours > 0 && time.minutes > 0 
                ? `${time.hours}h ${time.minutes}min` 
                : time.hours > 0 
                    ? `${time.hours}h` 
                    : `${time.minutes}min`;
            
            return `
                <div class="stat-card">
                    <div class="course-name">${course.name}</div>
                    ${course.code ? `<div class="course-code">${course.code}</div>` : ''}
                    <div class="hours">${timeDisplay}</div>
                    <button class="btn-danger" onclick="tracker.deleteCourse(${course.id})">Delete</button>
                </div>
            `;
        }).join('');

        statsContainer.innerHTML = `<div class="stats-grid">${statsHTML}</div>`;
    }

    // Update Logs Display
    updateLogsDisplay() {
        const logsContainer = document.getElementById('logsContainer');
        const filterCourseId = document.getElementById('filterCourse').value;

        let filteredLogs = this.logs;
        if (filterCourseId) {
            filteredLogs = this.logs.filter(log => log.courseId === parseInt(filterCourseId));
        }

        if (filteredLogs.length === 0) {
            logsContainer.innerHTML = `
                <div class="empty-state">
                    <p>No hours logged yet. Start tracking your project time!</p>
                </div>
            `;
            return;
        }

        // Sort logs by date (newest first)
        filteredLogs.sort((a, b) => new Date(b.date) - new Date(a.date));

        const logsHTML = filteredLogs.map(log => {
            const course = this.getCourseById(log.courseId);
            const courseName = course ? course.name : 'Unknown Project';
            const courseCode = course && course.code ? ` (${course.code})` : '';
            const formattedDate = new Date(log.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            // Format time display
            const time = this.decimalToTime(log.hours);
            const timeDisplay = time.hours > 0 && time.minutes > 0 
                ? `${time.hours}h ${time.minutes}min` 
                : time.hours > 0 
                    ? `${time.hours}h` 
                    : `${time.minutes}min`;

            // Build photos HTML
            let photosHTML = '';
            if (log.photos && log.photos.length > 0) {
                photosHTML = `
                    <div class="log-photos">
                        ${log.photos.map(photo => `
                            <div class="log-photo-thumbnail" onclick="tracker.showPhotoModal('${photo.data}')">
                                <img src="${photo.data}" alt="${photo.name}">
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            return `
                <div class="log-entry">
                    <div class="log-info">
                        <div class="log-header">
                            <span class="log-course">${courseName}${courseCode}</span>
                            <span class="log-hours">${timeDisplay}</span>
                        </div>
                        <div class="log-date">${formattedDate}</div>
                        ${log.notes ? `<div class="log-notes">${log.notes}</div>` : ''}
                        ${photosHTML}
                    </div>
                    <div class="log-actions">
                        <button class="btn-danger" onclick="tracker.deleteLog(${log.id})">Delete</button>
                    </div>
                </div>
            `;
        }).join('');

        logsContainer.innerHTML = logsHTML;
    }

    // Update Summary
    updateSummary() {
        const totalHours = this.logs.reduce((total, log) => total + log.hours, 0);
        const time = this.decimalToTime(totalHours);
        
        // Format total hours display
        let timeDisplay;
        if (time.hours > 0 && time.minutes > 0) {
            timeDisplay = `${time.hours}h ${time.minutes}min`;
        } else if (time.hours > 0) {
            timeDisplay = `${time.hours}h`;
        } else {
            timeDisplay = `${time.minutes}min`;
        }
        
        // Calculate credits (opintopiste): 27 hours = 1 op
        const credits = (totalHours / 27).toFixed(2);
        
        document.getElementById('totalHoursDisplay').textContent = timeDisplay;
        document.getElementById('totalCreditsDisplay').textContent = `${credits} op`;
        
        // Update project breakdown
        this.updateProjectBreakdown();
    }

    // Update Project Breakdown
    updateProjectBreakdown() {
        const breakdownContainer = document.getElementById('projectBreakdownDisplay');
        
        if (this.courses.length === 0) {
            breakdownContainer.innerHTML = '<div style="text-align: center; padding: 20px; opacity: 0.8;">No projects yet</div>';
            return;
        }
        
        // Calculate hours for each project
        const projectHours = this.courses.map(course => {
            const hours = this.getTotalHours(course.id);
            return {
                name: course.name,
                code: course.code,
                hours: hours
            };
        }).filter(p => p.hours > 0) // Only show projects with logged hours
          .sort((a, b) => b.hours - a.hours); // Sort by hours descending
        
        if (projectHours.length === 0) {
            breakdownContainer.innerHTML = '<div style="text-align: center; padding: 20px; opacity: 0.8;">No hours logged yet</div>';
            return;
        }
        
        const breakdownHTML = projectHours.map(project => {
            const time = this.decimalToTime(project.hours);
            const timeDisplay = time.hours > 0 && time.minutes > 0 
                ? `${time.hours}h ${time.minutes}min` 
                : time.hours > 0 
                    ? `${time.hours}h` 
                    : `${time.minutes}min`;
            
            const displayName = project.code ? `${project.name} (${project.code})` : project.name;
            
            return `
                <div class="project-breakdown-item">
                    <span class="project-breakdown-name">${displayName}</span>
                    <span class="project-breakdown-hours">${timeDisplay}</span>
                </div>
            `;
        }).join('');
        
        breakdownContainer.innerHTML = breakdownHTML;
    }

    // Export Data to CSV
    exportData() {
        if (this.logs.length === 0) {
            alert('No data to export!');
            return;
        }

        let csv = '';

        // Group logs by project
        const projectGroups = {};
        this.logs.forEach(log => {
            const courseId = log.courseId;
            if (!projectGroups[courseId]) {
                projectGroups[courseId] = [];
            }
            projectGroups[courseId].push(log);
        });

        // Export each project separately
        Object.keys(projectGroups).forEach((courseId, index) => {
            const course = this.getCourseById(parseInt(courseId));
            const courseName = course ? course.name : 'Unknown Project';
            const courseCode = course && course.code ? course.code : '';
            const logs = projectGroups[courseId];
            
            // Sort logs by date
            logs.sort((a, b) => new Date(a.date) - new Date(b.date));
            
            // Add project header
            if (index > 0) {
                csv += '\n\n'; // Add spacing between projects
            }
            csv += `PROJECT: ${courseName}${courseCode ? ' (' + courseCode + ')' : ''}\n`;
            csv += 'Date,Hours,Minutes,Total Hours,Notes\n';
            
            // Add each log entry for this project
            let projectTotalHours = 0;
            logs.forEach(log => {
                const time = this.decimalToTime(log.hours);
                const dateObj = new Date(log.date);
                const formattedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
                const notes = log.notes.replace(/,/g, ';').replace(/\n/g, ' ');
                
                csv += `${formattedDate},${time.hours},${time.minutes},${log.hours.toFixed(2)},"${notes}"\n`;
                projectTotalHours += log.hours;
            });
            
            // Add project total
            const totalTime = this.decimalToTime(projectTotalHours);
            csv += `TOTAL,${totalTime.hours},${totalTime.minutes},${projectTotalHours.toFixed(2)},\n`;
        });
        
        // Add grand total at the end
        const grandTotal = this.logs.reduce((total, log) => total + log.hours, 0);
        const grandTotalTime = this.decimalToTime(grandTotal);
        csv += `\n\nGRAND TOTAL (All Projects),${grandTotalTime.hours},${grandTotalTime.minutes},${grandTotal.toFixed(2)},\n`;

        // Create download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `project-hours-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully!');
    }

    // Dark Mode
    loadDarkMode() {
        const darkMode = localStorage.getItem('darkMode') === 'true';
        if (darkMode) {
            document.body.classList.add('dark-mode');
            this.updateDarkModeIcon();
        }
    }

    toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDark);
        this.updateDarkModeIcon();
    }

    updateDarkModeIcon() {
        const button = document.getElementById('darkModeToggle');
        const isDark = document.body.classList.contains('dark-mode');
        button.textContent = isDark ? '☀️' : '🌙';
    }

    // Show Notification
    showNotification(message) {
        // Simple alert for now - could be enhanced with a custom notification system
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4a90e2;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the app
const tracker = new CourseTracker();

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
