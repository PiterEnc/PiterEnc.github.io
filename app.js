// ========================================
// Expense Tracker App - Main JavaScript
// ========================================

// ----------------------------------------
// Configuration
// ----------------------------------------
const STORAGE_KEY = 'expenseTrackerData';

const CATEGORIES = {
    alquiler: { name: 'Alquiler', emoji: '🏠', color: '#FF6B6B' },
    electricidad: { name: 'Electricidad', emoji: '⚡', color: '#FDCB6E' },
    agua: { name: 'Agua', emoji: '💧', color: '#74B9FF' },
    internet: { name: 'Internet', emoji: '📶', color: '#A29BFE' },
    supermercado: { name: 'Supermercado', emoji: '🛒', color: '#55EFC4' },
    comida_domicilio: { name: 'Comida domicilio', emoji: '🛵', color: '#FAB1A0' },
    plataforma: { name: 'Plataforma', emoji: '🎬', color: '#A29BFE' },
    bizum: { name: 'Bizum', emoji: '💸', color: '#0984E3' },
    compras: { name: 'Compras', emoji: '🛍️', color: '#FD79A8' },
    trabajo: { name: 'Gastos trabajo', emoji: '💼', color: '#636E72' },
    gasoil: { name: 'Gasoil', emoji: '⛽', color: '#E17055' },
    ocio: { name: 'Ocio', emoji: '🎮', color: '#00CEC9' },
    otros: { name: 'Otros', emoji: '📝', color: '#B2BEC3' }
};

const MONTH_NAMES = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
];

const MONTH_NAMES_FULL = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

// ----------------------------------------
// State
// ----------------------------------------
let expenses = [];
let barChart = null;
let donutChart = null;
let currentEditId = null;
let currentHistoryFilter = 'all';
let currentViewDate = new Date();

// ----------------------------------------
// DOM Elements
// ----------------------------------------
const elements = {
    currentMonth: document.getElementById('currentMonth'),
    barChartCanvas: document.getElementById('barChart'),
    donutChartCanvas: document.getElementById('donutChart'),
    donutCenter: document.getElementById('donutCenter'),
    monthTotal: document.getElementById('monthTotal'),
    legendContainer: document.getElementById('legendContainer'),
    emptyState: document.getElementById('emptyState'),
    historySection: document.getElementById('historySection'),
    distributionSection: document.getElementById('distributionSection'),
    fabButton: document.getElementById('fabButton'),
    historyButton: document.getElementById('historyButton'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalClose: document.getElementById('modalClose'),
    expenseForm: document.getElementById('expenseForm'),
    amountInput: document.getElementById('amount'),
    categorySelect: document.getElementById('category'),
    subCategoryGroup: document.getElementById('subCategoryGroup'),
    subCategory: document.getElementById('subCategory'),
    descriptionGroup: document.getElementById('descriptionGroup'),
    descriptionLabel: document.getElementById('descriptionLabel'),
    description: document.getElementById('description'),
    dateInput: document.getElementById('expenseDate'),
    // History Modal
    historyModalOverlay: document.getElementById('historyModalOverlay'),
    historyModalClose: document.getElementById('historyModalClose'),
    historyMonthFilter: document.getElementById('historyMonthFilter'),
    expenseList: document.getElementById('expenseList'),
    historyEmpty: document.getElementById('historyEmpty'),
    // Edit Modal
    editModalOverlay: document.getElementById('editModalOverlay'),
    editModalClose: document.getElementById('editModalClose'),
    editExpenseForm: document.getElementById('editExpenseForm'),
    editExpenseId: document.getElementById('editExpenseId'),
    editAmountInput: document.getElementById('editAmount'),
    editCategorySelect: document.getElementById('editCategory'),
    editSubCategoryGroup: document.getElementById('editSubCategoryGroup'),
    editSubCategory: document.getElementById('editSubCategory'),
    editDescriptionGroup: document.getElementById('editDescriptionGroup'),
    editDescriptionLabel: document.getElementById('editDescriptionLabel'),
    editDescription: document.getElementById('editDescription'),
    editDateInput: document.getElementById('editExpenseDate'),
    deleteExpenseBtn: document.getElementById('deleteExpenseBtn'),
    // Confirm Modal
    confirmModalOverlay: document.getElementById('confirmModalOverlay'),
    confirmCancelBtn: document.getElementById('confirmCancel'),
    confirmDeleteBtn: document.getElementById('confirmDelete')
};

// ----------------------------------------
// LocalStorage Functions
// ----------------------------------------
function loadExpenses() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        expenses = data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading expenses:', error);
        expenses = [];
    }
}

function saveExpenses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
        console.error('Error saving expenses:', error);
    }
}



function toggleFormFields(category, prefix = '') {
    // Determine elements based on prefix (none for Add, 'edit' for Edit)
    const isEdit = prefix === 'edit';
    // Access elements dynamically or via explicit mapping if preferred
    // Since 'elements' keys were named specifically, we map them:
    const subGroup = isEdit ? elements.editSubCategoryGroup : elements.subCategoryGroup;
    const subInput = isEdit ? elements.editSubCategory : elements.subCategory;
    const descGroup = isEdit ? elements.editDescriptionGroup : elements.descriptionGroup;
    const descLabel = isEdit ? elements.editDescriptionLabel : elements.descriptionLabel;
    const descInput = isEdit ? elements.editDescription : elements.description;

    // Reset visibility
    if (subGroup) subGroup.classList.add('hidden');
    if (descGroup) descGroup.classList.add('hidden');

    // Reset required attributes to avoid validation errors on hidden fields
    if (subInput) subInput.required = false;
    if (descInput) descInput.required = false;

    if (category === 'plataforma') {
        if (subGroup) subGroup.classList.remove('hidden');
        if (subInput) subInput.required = true;
    } else if (category === 'bizum') {
        if (descGroup) descGroup.classList.remove('hidden');
        if (descLabel) descLabel.textContent = 'Nombre destinatario';
        if (descInput) descInput.required = true;
    } else if (category === 'compras') {
        if (descGroup) descGroup.classList.remove('hidden');
        if (descLabel) descLabel.textContent = 'Detalle compra';
        if (descInput) descInput.required = true;
    }
}

function addExpense(amount, category, date, subCategory = '', description = '') {
    const expense = {
        id: Date.now(),
        amount: parseFloat(amount),
        category: category,
        date: date,
        subCategory: subCategory,
        description: description,
        createdAt: new Date().toISOString()
    };
    expenses.push(expense);
    saveExpenses();
    return expense;
}

function updateExpense(id, amount, category, date, subCategory = '', description = '') {
    const numId = parseInt(id);
    const index = expenses.findIndex(exp => exp.id === numId);
    if (index !== -1) {
        expenses[index].amount = parseFloat(amount);
        expenses[index].category = category;
        expenses[index].date = date;
        expenses[index].subCategory = subCategory;
        expenses[index].description = description;
        saveExpenses();
        return true;
    }
    return false;
}

function deleteExpense(id) {
    const numId = parseInt(id);
    const index = expenses.findIndex(exp => exp.id === numId);
    if (index !== -1) {
        expenses.splice(index, 1);
        saveExpenses();
        return true;
    }
    return false;
}

function getExpenseById(id) {
    const numId = parseInt(id);
    return expenses.find(exp => exp.id === numId);
}

// ----------------------------------------
// Data Processing Functions
// ----------------------------------------
function getMonthKey(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getLast6Months() {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            key: getMonthKey(date),
            label: MONTH_NAMES[date.getMonth()],
            year: date.getFullYear(),
            month: date.getMonth()
        });
    }

    return months;
}

function getMonthlyTotals() {
    const months = getLast6Months();
    const totals = {};

    months.forEach(m => {
        totals[m.key] = 0;
    });

    expenses.forEach(expense => {
        const key = getMonthKey(expense.date);
        if (totals.hasOwnProperty(key)) {
            totals[key] += expense.amount;
        }
    });

    return months.map(m => ({
        ...m,
        total: totals[m.key]
    }));
}

function getCurrentMonthExpenses() {
    const currentKey = getMonthKey(currentViewDate);
    return expenses.filter(expense => getMonthKey(expense.date) === currentKey);
}

function getCategoryTotals() {
    const currentExpenses = getCurrentMonthExpenses();
    const totals = {};

    currentExpenses.forEach(expense => {
        if (!totals[expense.category]) {
            totals[expense.category] = 0;
        }
        totals[expense.category] += expense.amount;
    });

    return Object.entries(totals)
        .map(([category, total]) => ({
            category,
            total,
            ...CATEGORIES[category]
        }))
        .sort((a, b) => b.total - a.total);
}

function getCurrentMonthTotal() {
    return getCurrentMonthExpenses().reduce((sum, exp) => sum + exp.amount, 0);
}

// ----------------------------------------
// Chart Functions
// ----------------------------------------
function initBarChart() {
    const ctx = elements.barChartCanvas.getContext('2d');
    const monthlyData = getMonthlyTotals();
    const currentMonthKey = getMonthKey(currentViewDate);

    // Determine colors based on theme
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const textColor = isDark ? '#B2BEC3' : '#636E72';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';

    const backgroundColors = monthlyData.map(m =>
        m.key === currentMonthKey ? '#FF6B6B' : (isDark ? '#4A4A6A' : '#E0E0E0')
    );

    barChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthlyData.map(m => m.label),
            datasets: [{
                data: monthlyData.map(m => m.total),
                backgroundColor: backgroundColors,
                borderRadius: 8,
                borderSkipped: false,
                barThickness: 32
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: isDark ? '#2A2A4A' : '#FFFFFF',
                    titleColor: isDark ? '#F5F5F5' : '#2D3436',
                    bodyColor: isDark ? '#B2BEC3' : '#636E72',
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `€${context.raw.toFixed(2)}`
                    }
                }
            },
            onClick: (e, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const data = monthlyData[index];
                    currentViewDate = new Date(data.year, data.month, 1);

                    updateCurrentMonth();
                    updateCharts();
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: "'Poppins', sans-serif",
                            size: 12
                        }
                    }
                },
                y: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: "'Poppins', sans-serif",
                            size: 11
                        },
                        callback: (value) => `€${value}`
                    },
                    beginAtZero: true
                }
            }
        }
    });
}

function initDonutChart() {
    const ctx = elements.donutChartCanvas.getContext('2d');
    const categoryData = getCategoryTotals();

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // If no data, show placeholder
    const hasData = categoryData.length > 0;
    const labels = hasData ? categoryData.map(c => c.name) : ['Sin gastos'];
    const data = hasData ? categoryData.map(c => c.total) : [1];
    const colors = hasData ? categoryData.map(c => c.color) : [isDark ? '#4A4A6A' : '#E0E0E0'];

    donutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 0,
                cutout: '70%',
                spacing: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: isDark ? '#2A2A4A' : '#FFFFFF',
                    titleColor: isDark ? '#F5F5F5' : '#2D3436',
                    bodyColor: isDark ? '#B2BEC3' : '#636E72',
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 12,
                    callbacks: {
                        label: (context) => {
                            if (!hasData) return 'Sin gastos';
                            const total = getCurrentMonthTotal();
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return `€${context.raw.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function updateCharts() {
    const monthlyData = getMonthlyTotals();
    const categoryData = getCategoryTotals();
    const currentMonthKey = getMonthKey(currentViewDate);
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Update bar chart
    if (barChart) {
        barChart.data.datasets[0].data = monthlyData.map(m => m.total);
        barChart.data.datasets[0].backgroundColor = monthlyData.map(m =>
            m.key === currentMonthKey ? '#FF6B6B' : (isDark ? '#4A4A6A' : '#E0E0E0')
        );
        barChart.update('active');
    }

    // Update donut chart
    if (donutChart) {
        const hasData = categoryData.length > 0;
        donutChart.data.labels = hasData ? categoryData.map(c => c.name) : ['Sin gastos'];
        donutChart.data.datasets[0].data = hasData ? categoryData.map(c => c.total) : [1];
        donutChart.data.datasets[0].backgroundColor = hasData
            ? categoryData.map(c => c.color)
            : [isDark ? '#4A4A6A' : '#E0E0E0'];
        donutChart.update('active');
    }

    // Update total
    const total = getCurrentMonthTotal();
    elements.monthTotal.textContent = `€${total.toFixed(2)}`;

    // Update legend
    updateLegend(categoryData);

    // Toggle empty state
    updateEmptyState();
}

function updateLegend(categoryData) {
    elements.legendContainer.innerHTML = '';

    categoryData.forEach(cat => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `
            <span class="legend-color" style="background-color: ${cat.color}"></span>
            <span>${cat.emoji} ${cat.name}</span>
        `;
        elements.legendContainer.appendChild(item);
    });
}

function updateEmptyState() {
    const currentExpenses = getCurrentMonthExpenses();
    const hasExpenses = currentExpenses.length > 0;

    elements.emptyState.classList.toggle('visible', !hasExpenses);
    elements.historySection.classList.toggle('hidden', false);
    elements.distributionSection.classList.toggle('hidden', !hasExpenses);
}

// ----------------------------------------
// UI Functions
// ----------------------------------------
function updateCurrentMonth() {
    const monthName = MONTH_NAMES_FULL[currentViewDate.getMonth()];
    const year = currentViewDate.getFullYear();
    elements.currentMonth.textContent = `${monthName} ${year}`;
}

function openModal() {
    elements.modalOverlay.classList.add('active');
    elements.fabButton.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    elements.dateInput.value = today;

    // Focus amount input
    setTimeout(() => {
        elements.amountInput.focus();
    }, 300);
}

function closeModal() {
    elements.modalOverlay.classList.remove('active');
    elements.fabButton.classList.remove('active');
    document.body.style.overflow = '';

    // Reset form
    elements.expenseForm.reset();
}

function handleFormSubmit(e) {
    e.preventDefault();

    // Get values
    let amount = elements.amountInput.value.replace(',', '.');
    const category = elements.categorySelect.value;
    const date = elements.dateInput.value;
    const subCategory = elements.subCategory ? elements.subCategory.value : '';
    const description = elements.description ? elements.description.value : '';

    // Validate
    amount = parseFloat(amount);
    if (isNaN(amount) || amount <= 0) {
        elements.amountInput.focus();
        return;
    }

    if (!category) {
        elements.categorySelect.focus();
        return;
    }

    if (!date) {
        elements.dateInput.focus();
        return;
    }

    // Add expense
    addExpense(amount, category, date, subCategory, description);

    // Update UI
    updateCharts();

    // Close modal
    closeModal();

    // Visual feedback
    showSuccessFeedback();
}

function showSuccessFeedback() {
    const fab = elements.fabButton;
    fab.style.transform = 'scale(1.2)';
    setTimeout(() => {
        fab.style.transform = 'scale(1)';
    }, 200);
}

// ----------------------------------------
// History Modal Functions
// ----------------------------------------
function openHistoryModal() {
    populateMonthFilter();
    renderExpenseList();
    elements.historyModalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeHistoryModal() {
    elements.historyModalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function populateMonthFilter() {
    const months = getAvailableMonths();
    elements.historyMonthFilter.innerHTML = '';

    // Add "All" option
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'Todos los meses';
    elements.historyMonthFilter.appendChild(allOption);

    // Add month options
    months.forEach(month => {
        const option = document.createElement('option');
        option.value = month.key;
        option.textContent = `${MONTH_NAMES_FULL[month.month]} ${month.year}`;
        elements.historyMonthFilter.appendChild(option);
    });

    elements.historyMonthFilter.value = currentHistoryFilter;
}

function getAvailableMonths() {
    const monthSet = new Set();
    const months = [];

    expenses.forEach(exp => {
        const key = getMonthKey(exp.date);
        if (!monthSet.has(key)) {
            monthSet.add(key);
            const d = new Date(exp.date);
            months.push({
                key: key,
                year: d.getFullYear(),
                month: d.getMonth()
            });
        }
    });

    // Sort by date descending
    months.sort((a, b) => b.key.localeCompare(a.key));

    return months;
}

function getFilteredExpenses() {
    let filtered = [...expenses];

    if (currentHistoryFilter !== 'all') {
        filtered = filtered.filter(exp => getMonthKey(exp.date) === currentHistoryFilter);
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    return filtered;
}

function renderExpenseList() {
    const filtered = getFilteredExpenses();
    elements.expenseList.innerHTML = '';

    if (filtered.length === 0) {
        elements.expenseList.classList.add('hidden');
        elements.historyEmpty.classList.add('visible');
        return;
    }

    elements.expenseList.classList.remove('hidden');
    elements.historyEmpty.classList.remove('visible');

    filtered.forEach(expense => {
        const cat = CATEGORIES[expense.category] || { name: expense.category, emoji: '📝', color: '#B2BEC3' };
        const dateObj = new Date(expense.date);
        const formattedDate = `${dateObj.getDate()} ${MONTH_NAMES[dateObj.getMonth()]} ${dateObj.getFullYear()}`;

        // Construct display name with details
        let displayName = cat.name;
        if (expense.category === 'plataforma' && expense.subCategory) {
            displayName += ` - ${expense.subCategory}`;
        } else if (expense.category === 'bizum' && expense.description) {
            displayName += ` - ${expense.description}`;
        } else if (expense.category === 'compras' && expense.description) {
            displayName += ` - ${expense.description}`;
        } else if (expense.category === 'comida_domicilio') {
            // Optional: if user wants details here too? User didn't specify dynamic field for this one but new category.
        }

        const item = document.createElement('div');
        item.className = 'expense-item';
        item.dataset.id = expense.id;
        item.innerHTML = `
            <div class="expense-emoji">${cat.emoji}</div>
            <div class="expense-details">
                <div class="expense-category">${displayName}</div>
                <div class="expense-date">${formattedDate}</div>
            </div>
            <div class="expense-amount">€${expense.amount.toFixed(2)}</div>
            <i data-lucide="chevron-right" class="expense-arrow"></i>
        `;

        item.addEventListener('click', () => {
            // Sync dashboard view to this expense's month
            const expDate = new Date(expense.date);
            // Set view date to 1st of expense month
            currentViewDate = new Date(expDate.getFullYear(), expDate.getMonth(), 1);

            updateCurrentMonth();
            updateCharts();

            // Also update history filter to show we are focusing on this context?
            // Optional: for now keep filter as is (might be 'all') but dashboard updates.

            openEditModal(expense.id);
        });
        elements.expenseList.appendChild(item);
    });

    // Reinitialize icons for new elements
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ----------------------------------------
// Edit Modal Functions
// ----------------------------------------
function openEditModal(expenseId) {
    const expense = getExpenseById(expenseId);
    if (!expense) return;

    currentEditId = expenseId;

    // Populate form
    elements.editExpenseId.value = expense.id;
    elements.editAmountInput.value = expense.amount.toFixed(2);
    elements.editCategorySelect.value = expense.category;
    elements.editDateInput.value = expense.date;

    // Toggle fields first
    toggleFormFields(expense.category, 'edit');

    // Populate dynamic fields
    if (elements.editSubCategory) elements.editSubCategory.value = expense.subCategory || '';
    if (elements.editDescription) elements.editDescription.value = expense.description || '';

    // Close history modal, open edit modal
    closeHistoryModal();
    elements.editModalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeEditModal() {
    elements.editModalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    currentEditId = null;
    elements.editExpenseForm.reset();
}

function handleEditFormSubmit(e) {
    e.preventDefault();

    const id = parseInt(elements.editExpenseId.value);
    let amount = elements.editAmountInput.value.replace(',', '.');
    const category = elements.editCategorySelect.value;
    const date = elements.editDateInput.value;
    const subCategory = elements.editSubCategory ? elements.editSubCategory.value : '';
    const description = elements.editDescription ? elements.editDescription.value : '';

    amount = parseFloat(amount);
    if (isNaN(amount) || amount <= 0) {
        elements.editAmountInput.focus();
        return;
    }

    if (!category) {
        elements.editCategorySelect.focus();
        return;
    }

    if (!date) {
        elements.editDateInput.focus();
        return;
    }

    if (updateExpense(id, amount, category, date, subCategory, description)) {
        updateCharts();
        closeEditModal();
        // Reopen history to show updated list
        openHistoryModal();
    }
}

function handleDeleteExpense() {
    if (!currentEditId) return;
    showConfirmModal();
}

function showConfirmModal() {
    elements.confirmModalOverlay.classList.add('active');
}

function hideConfirmModal() {
    elements.confirmModalOverlay.classList.remove('active');
}

function handleConfirmDelete() {
    if (deleteExpense(currentEditId)) {
        updateCharts();
        hideConfirmModal();
        closeEditModal();
        // Reopen history to show updated list
        openHistoryModal();
    }
}

// ----------------------------------------
// Event Listeners
// ----------------------------------------
function initEventListeners() {
    // FAB buttons
    elements.fabButton.addEventListener('click', openModal);
    elements.historyButton.addEventListener('click', openHistoryModal);

    // Add Expense Modal
    elements.modalClose.addEventListener('click', closeModal);
    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) {
            closeModal();
        }
    });
    // Toggle fields on category change
    elements.categorySelect.addEventListener('change', (e) => {
        toggleFormFields(e.target.value);
    });
    elements.expenseForm.addEventListener('submit', handleFormSubmit);

    // History Modal
    elements.historyModalClose.addEventListener('click', closeHistoryModal);
    elements.historyModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.historyModalOverlay) {
            closeHistoryModal();
        }
    });
    elements.historyMonthFilter.addEventListener('change', (e) => {
        currentHistoryFilter = e.target.value;
        const selectedKey = e.target.value;

        // Update View Date
        if (selectedKey !== 'all') {
            const [year, month] = selectedKey.split('-');
            currentViewDate = new Date(year, month - 1, 1);
        } else {
            // If 'all' is selected, maybe revert to today? 
            // Or stick to the last selected? Let's revert to today for the dashboard view
            currentViewDate = new Date();
        }

        updateCurrentMonth();
        updateCharts();
        renderExpenseList();
    });

    // Edit Modal
    elements.editModalClose.addEventListener('click', closeEditModal);
    elements.editModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.editModalOverlay) {
            closeEditModal();
        }
    });
    // Toggle fields on category change (Edit)
    elements.editCategorySelect.addEventListener('change', (e) => {
        toggleFormFields(e.target.value, 'edit');
    });
    elements.editExpenseForm.addEventListener('submit', handleEditFormSubmit);
    elements.deleteExpenseBtn.addEventListener('click', handleDeleteExpense);

    // Confirm Modal
    elements.confirmModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.confirmModalOverlay) hideConfirmModal();
    });
    elements.confirmCancelBtn.addEventListener('click', hideConfirmModal);
    elements.confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

    // Escape key for all modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.modalOverlay.classList.contains('active')) {
                closeModal();
            } else if (elements.confirmModalOverlay && elements.confirmModalOverlay.classList.contains('active')) {
                hideConfirmModal();
            } else if (elements.historyModalOverlay.classList.contains('active')) {
                closeHistoryModal();
            }
            if (elements.editModalOverlay.classList.contains('active')) {
                closeEditModal();
            }
        }
    });

    // Amount inputs - allow only numbers and decimal
    const handleAmountInput = (e) => {
        let value = e.target.value;
        value = value.replace(/[^0-9.,]/g, '');
        const parts = value.split(/[.,]/);
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        e.target.value = value;
    };

    elements.amountInput.addEventListener('input', handleAmountInput);
    elements.editAmountInput.addEventListener('input', handleAmountInput);

    // Theme change listener
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (barChart) {
            barChart.destroy();
            initBarChart();
        }
        if (donutChart) {
            donutChart.destroy();
            initDonutChart();
        }
        updateCharts();
    });
}

// ----------------------------------------
// Initialization
// ----------------------------------------
function init() {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Load data
    loadExpenses();

    // Update UI
    updateCurrentMonth();

    // Initialize charts
    initBarChart();
    initDonutChart();

    // Update with data
    updateCharts();

    // Setup event listeners
    initEventListeners();

    console.log('Expense Tracker initialized successfully!');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
