// State Management
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// DOM Elements
const elements = {
    taskInput: document.getElementById("taskInput"),
    taskDate: document.getElementById("taskDate"),
    priority: document.getElementById("priority"),
    addTaskBtn: document.getElementById("addTaskBtn"),
    taskList: document.getElementById("taskList"),
    pendingTaskList: document.getElementById("pendingTaskList"),
    completedTaskList: document.getElementById("completedTaskList"),
    totalTasks: document.getElementById("totalTasks"),
    completedTasks: document.getElementById("completedTasks"),
    pendingTasks: document.getElementById("pendingTasks"),
    searchTask: document.getElementById("searchTask"),
    progressBar: document.querySelector(".progress"),
    progressText: document.getElementById("progressText"),
    themeToggle: document.getElementById("themeToggle"),
    menuItems: document.querySelectorAll(".menu li"),
    sections: document.querySelectorAll(".page-section"),
    analyticsContent: document.getElementById("analyticsContent"),
    lightModeBtn: document.getElementById("lightModeBtn"),
    clearDataBtn: document.getElementById("clearDataBtn")
};

// Initialize
window.addEventListener("DOMContentLoaded", () => {
    renderAll();
    setupNavigation();
});

// Navigation Logic
function setupNavigation() {
    elements.menuItems.forEach(item => {
        item.addEventListener("click", () => {
            const targetSection = item.getAttribute("data-section");
            
            // Update Active Menu
            elements.menuItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");

            // Switch Sections
            elements.sections.forEach(section => {
                if (section.id === targetSection) {
                    section.classList.remove("hidden");
                } else {
                    section.classList.add("hidden");
                }
            });

            renderSection(targetSection);
        });
    });
}

// Rendering Logic
function renderSection(sectionId) {
    switch (sectionId) {
        case "dashboard":
            renderTasks(tasks, elements.taskList);
            updateStats();
            break;
        case "myTasks":
            const pending = tasks.filter(t => !t.completed);
            renderTasks(pending, elements.pendingTaskList);
            break;
        case "completed":
            const completed = tasks.filter(t => t.completed);
            renderTasks(completed, elements.completedTaskList);
            break;
        case "analytics":
            renderAnalytics();
            break;
    }
}

function renderAll() {
    renderTasks(tasks, elements.taskList);
    updateStats();
}

function renderTasks(taskArray, container) {
    if (!container) return;
    container.innerHTML = "";
    
    if (taskArray.length === 0) {
        container.innerHTML = `<div class="empty-state">No tasks found.</div>`;
        return;
    }

    taskArray.forEach(task => {
        const card = document.createElement("div");
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="task-info">
                <div class="task-title">${task.text}</div>
                <div class="task-date"><i class="far fa-calendar-alt"></i> ${task.date || "No deadline"}</div>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="complete-btn" title="${task.completed ? 'Undo' : 'Complete'}">
                    <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="delete-btn" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        const completeBtn = card.querySelector(".complete-btn");
        completeBtn.addEventListener("click", () => toggleComplete(task.id));

        const deleteBtn = card.querySelector(".delete-btn");
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        container.appendChild(card);
    });
}

// Task Operations
elements.addTaskBtn.addEventListener("click", () => {
    const text = elements.taskInput.value.trim();
    if (!text) return alert("Please enter a task!");

    const task = {
        id: Date.now(),
        text: text,
        date: elements.taskDate.value,
        priority: elements.priority.value,
        completed: false
    };

    tasks.push(task);
    saveAndRefresh();
    elements.taskInput.value = "";
    elements.taskDate.value = "";
});

function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveAndRefresh();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRefresh();
}

function saveAndRefresh() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderAll();
    
    // Also refresh the current section if it's not dashboard
    const activeSection = document.querySelector(".menu li.active").getAttribute("data-section");
    if (activeSection !== "dashboard") {
        renderSection(activeSection);
    }
}

// Stats & Progress
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    elements.totalTasks.textContent = total;
    elements.completedTasks.textContent = completed;
    elements.pendingTasks.textContent = pending;
    elements.progressBar.style.width = `${percent}%`;
    elements.progressText.textContent = `${percent}%`;
}

// Search
elements.searchTask.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = tasks.filter(t => t.text.toLowerCase().includes(term));
    renderTasks(filtered, elements.taskList);
});

// Analytics
function renderAnalytics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const high = tasks.filter(t => t.priority === "High").length;
    const medium = tasks.filter(t => t.priority === "Medium").length;
    const low = tasks.filter(t => t.priority === "Low").length;

    elements.analyticsContent.innerHTML = `
        <div class="analytics-grid">
            <div class="stat-card">
                <h3>Completion Rate</h3>
                <p>${total === 0 ? 0 : Math.round((completed/total)*100)}%</p>
            </div>
            <div class="stat-card">
                <h3>High Priority</h3>
                <p>${high}</p>
            </div>
            <div class="stat-card">
                <h3>Medium Priority</h3>
                <p>${medium}</p>
            </div>
            <div class="stat-card">
                <h3>Low Priority</h3>
                <p>${low}</p>
            </div>
        </div>
    `;
}

// Theme & Settings
const toggleTheme = () => {
    document.body.classList.toggle("light-mode");
    const icon = elements.themeToggle.querySelector("i");
    if (document.body.classList.contains("light-mode")) {
        icon.classList.replace("fa-moon", "fa-sun");
    } else {
        icon.classList.replace("fa-sun", "fa-moon");
    }
};

elements.themeToggle.addEventListener("click", toggleTheme);
elements.lightModeBtn.addEventListener("click", toggleTheme);

elements.clearDataBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to clear all tasks?")) {
        tasks = [];
        saveAndRefresh();
    }
});
