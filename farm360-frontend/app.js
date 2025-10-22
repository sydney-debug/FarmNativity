// Farm Connect Frontend JavaScript - Enhanced Version
class FarmConnect {
    constructor() {
        this.currentUser = null;
        this.apiBaseUrl = window.ENV?.API_BASE_URL || 'http://localhost:3000';
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.loadingStates = new Set();
        this.cache = new Map();
        this.initializeApp();
    }

    initializeApp() {
        this.setupEventListeners();
        this.applyTheme();
        this.checkAuthStatus();
        this.showLoadingScreen();
    }

    setupEventListeners() {
        // Auth tabs
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchAuthTab(tab.dataset.tab));
        });

        // Auth forms with validation
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());

        // Mobile menu toggle
        document.getElementById('hamburger').addEventListener('click', () => this.toggleMobileMenu());

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        // Modal
        document.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('animal-modal')) {
                this.closeModal();
            }
        });

        // Dashboard actions
        document.getElementById('add-animal-btn')?.addEventListener('click', () => this.showAnimalModal());
        document.getElementById('add-crop-btn')?.addEventListener('click', () => this.showCropModal());
        document.getElementById('find-nearby-vets-btn')?.addEventListener('click', () => this.findNearbyVets());
        document.getElementById('add-sale-btn')?.addEventListener('click', () => this.showSaleModal());
        document.getElementById('add-expense-btn')?.addEventListener('click', () => this.showExpenseModal());
        document.getElementById('export-data-btn')?.addEventListener('click', () => this.exportData());
        document.getElementById('refresh-data')?.addEventListener('click', () => this.refreshDashboard());

        // Animal form
        document.getElementById('animal-form')?.addEventListener('submit', (e) => this.handleAnimalSubmit(e));

        // Filters
        document.getElementById('animal-search')?.addEventListener('input', (e) => this.filterAnimals(e.target.value));
        document.getElementById('vet-search')?.addEventListener('input', (e) => this.filterVets(e.target.value));
        document.getElementById('vet-distance')?.addEventListener('input', (e) => this.updateDistanceValue(e.target.value));
        document.getElementById('clear-filters')?.addEventListener('click', () => this.clearFilters());

        // Chart downloads
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.downloadChart(e.target.closest('.chart-btn').dataset.chart));
        });

        // Date range change
        document.getElementById('date-range')?.addEventListener('change', () => this.refreshDashboard());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Online/offline detection
        window.addEventListener('online', () => this.handleOnlineStatus());
        window.addEventListener('offline', () => this.handleOfflineStatus());
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'r':
                    e.preventDefault();
                    this.refreshDashboard();
                    break;
                case 'd':
                    e.preventDefault();
                    this.handleNavigation({ preventDefault: () => {}, target: { getAttribute: () => 'dashboard' } });
                    break;
                case 'Escape':
                    this.closeModal();
                    break;
            }
        }
    }

    handleOnlineStatus() {
        this.showToast('Back online', 'success');
        this.refreshDashboard();
    }

    handleOfflineStatus() {
        this.showToast('You are offline. Some features may not work.', 'warning');
    }

    switchAuthTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update forms
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
        document.getElementById(`${tab}-form`).classList.add('active');
    }

    async handleLogin(e) {
        e.preventDefault();
        this.clearErrors('loginForm');

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!this.validateEmail(email)) {
            this.showFieldError('login-email', 'Please enter a valid email address');
            return;
        }

        if (!password) {
            this.showFieldError('login-password', 'Password is required');
            return;
        }

        this.setLoading('loginForm', true);

        try {
            const response = await this.makeRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            if (response.success) {
                this.currentUser = response.user;
                localStorage.setItem('token', response.token);
                this.showToast('Login successful!', 'success');
                this.showMainContent();
                await this.loadDashboard();
            } else {
                this.showToast(response.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please check your connection.', 'error');
        } finally {
            this.setLoading('loginForm', false);
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        this.clearErrors('signupForm');

        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const role = document.getElementById('user-role').value;

        if (!name || name.length < 2) {
            this.showFieldError('signup-name', 'Name must be at least 2 characters');
            return;
        }

        if (!this.validateEmail(email)) {
            this.showFieldError('signup-email', 'Please enter a valid email address');
            return;
        }

        if (!password || password.length < 6) {
            this.showFieldError('signup-password', 'Password must be at least 6 characters');
            return;
        }

        if (!role) {
            this.showFieldError('user-role', 'Please select a role');
            return;
        }

        this.setLoading('signupForm', true);

        try {
            const response = await this.makeRequest('/auth/signup', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, role }),
            });

            if (response.success) {
                this.showToast('Account created successfully! Please login.', 'success');
                this.switchAuthTab('login');
            } else {
                this.showToast(response.message || 'Signup failed', 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showToast('Signup failed. Please try again.', 'error');
        } finally {
            this.setLoading('signupForm', false);
        }
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);
        if (field && errorElement) {
            field.classList.add('error');
            errorElement.textContent = message;
        }
    }

    clearErrors(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.querySelectorAll('.error-message').forEach(el => el.textContent = '');
            form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        }
    }

    setLoading(formId, isLoading) {
        const form = document.getElementById(formId);
        if (form) {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = isLoading;
                submitBtn.innerHTML = isLoading ? '<i class="fas fa-spinner fa-spin"></i> Loading...' : submitBtn.textContent;
            }
        }
    }

    handleNavigation(e) {
        e.preventDefault();
        const section = e.target.getAttribute('href')?.substring(1);

        if (section) {
            // Hide all sections
            document.querySelectorAll('.content-section').forEach(sec => sec.classList.add('hidden'));

            // Show selected section
            const targetSection = document.getElementById(section);
            if (targetSection) {
                targetSection.classList.remove('hidden');

                // Update active nav link
                document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
                e.target.classList.add('active');

                // Load section data
                this.loadSection(section);

                // Smooth scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    }

    loadSection(section) {
        switch (section) {
            case 'animals':
                this.loadAnimals();
                break;
            case 'crops':
                this.loadCrops();
                break;
            case 'vets':
                this.loadVets();
                break;
            case 'financial':
                this.loadFinancialData();
                break;
        }
    }

    async loadDashboard() {
        this.showLoadingScreen();

        try {
            // Load dashboard statistics
            const [animalsRes, cropsRes, financialRes] = await Promise.all([
                this.makeRequest('/animals'),
                this.makeRequest('/crops'),
                this.makeRequest('/reports/profit-loss'),
            ]);

            if (animalsRes.success) {
                const animals = animalsRes.data || animalsRes.animals || [];
                document.getElementById('total-animals').textContent = animals.length;
            }

            if (cropsRes.success) {
                const crops = cropsRes.data || cropsRes.crops || [];
                document.getElementById('total-crops').textContent = crops.length;
            }

            if (financialRes.success) {
                const financial = financialRes.data || financialRes.report || {};
                document.getElementById('total-income').textContent = `$${financial.totalIncome || 0}`;
                document.getElementById('profit-loss').textContent = `$${financial.profit || 0}`;
            }

            this.loadCharts();
        } catch (error) {
            console.error('Dashboard load error:', error);
            this.showToast('Failed to load dashboard data', 'error');
        } finally {
            this.hideLoadingScreen();
        }
    }

    loadCharts() {
        // Income vs Expenses Chart
        const incomeCtx = document.getElementById('income-expense-chart');
        if (incomeCtx && !incomeCtx.chart) {
            incomeCtx.chart = new Chart(incomeCtx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Income',
                        data: [1200, 1900, 3000, 5000, 2000, 3000],
                        borderColor: 'rgb(16, 185, 129)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                    }, {
                        label: 'Expenses',
                        data: [1000, 1500, 2000, 2500, 1800, 2200],
                        borderColor: 'rgb(239, 68, 68)',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)',
                            }
                        },
                        x: {
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)',
                            }
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index',
                    },
                }
            });
        }

        // Animal Health Chart
        const healthCtx = document.getElementById('animal-health-chart');
        if (healthCtx && !healthCtx.chart) {
            healthCtx.chart = new Chart(healthCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['Healthy', 'Under Treatment', 'Critical'],
                    datasets: [{
                        data: [65, 25, 10],
                        backgroundColor: [
                            'rgb(16, 185, 129)',
                            'rgb(245, 158, 11)',
                            'rgb(239, 68, 68)'
                        ],
                        borderWidth: 0,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                        },
                    },
                    cutout: '60%',
                }
            });
        }
    }

    async loadAnimals() {
        try {
            const response = await this.makeRequest('/animals');
            if (response.success) {
                this.displayAnimals(response.data || response.animals || []);
            }
        } catch (error) {
            console.error('Load animals error:', error);
            this.showToast('Failed to load animals', 'error');
        }
    }

    displayAnimals(animals) {
        const container = document.getElementById('animals-list');
        container.innerHTML = '';

        if (animals.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-cow"></i>
                    <h3>No animals found</h3>
                    <p>Add your first animal to get started</p>
                    <button onclick="farmApp.showAnimalModal()" class="btn-primary">Add Animal</button>
                </div>
            `;
            return;
        }

        animals.forEach(animal => {
            const card = document.createElement('div');
            card.className = 'animal-card';
            card.innerHTML = `
                <div class="card-header">
                    <h3>${this.escapeHtml(animal.name)}</h3>
                    <span class="status-badge ${animal.status}">${animal.status}</span>
                </div>
                <div class="card-content">
                    <p><strong>Species:</strong> ${this.escapeHtml(animal.species)}</p>
                    <p><strong>Breed:</strong> ${this.escapeHtml(animal.breed || 'N/A')}</p>
                    <p><strong>Birth Date:</strong> ${animal.birth_date ? new Date(animal.birth_date).toLocaleDateString() : 'N/A'}</p>
                    <p><strong>Weight:</strong> ${animal.weight ? `${animal.weight} kg` : 'N/A'}</p>
                    <p><strong>Gender:</strong> ${this.escapeHtml(animal.gender || 'N/A')}</p>
                </div>
                <div class="card-actions">
                    <button onclick="farmApp.editAnimal(${animal.id})" class="btn-secondary">Edit</button>
                    <button onclick="farmApp.viewHealthRecords(${animal.id})" class="btn-secondary">Health</button>
                    <button onclick="farmApp.deleteAnimal(${animal.id})" class="btn-danger">Delete</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    async loadVets() {
        try {
            const response = await this.makeRequest('/vets');
            if (response.success) {
                this.displayVets(response.data || response.vets || []);
            }
        } catch (error) {
            console.error('Load vets error:', error);
            this.showToast('Failed to load veterinarians', 'error');
        }
    }

    displayVets(vets) {
        const container = document.getElementById('vets-list');
        container.innerHTML = '';

        if (vets.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-md"></i>
                    <h3>No veterinarians found</h3>
                    <p>Search for nearby vets or add your practice</p>
                </div>
            `;
            return;
        }

        vets.forEach(vet => {
            const card = document.createElement('div');
            card.className = 'vet-card';
            card.innerHTML = `
                <div class="card-header">
                    <h3>${this.escapeHtml(vet.full_name || vet.name)}</h3>
                    <span class="rating">${'★'.repeat(Math.floor(vet.rating || 5))}</span>
                </div>
                <div class="card-content">
                    <p><strong>Specialty:</strong> ${this.escapeHtml(vet.specialty || 'General')}</p>
                    <p><strong>Phone:</strong> ${this.escapeHtml(vet.phone || 'N/A')}</p>
                    <p><strong>Email:</strong> ${this.escapeHtml(vet.email || 'N/A')}</p>
                    <p><strong>Distance:</strong> ${vet.distance ? `${vet.distance} km` : 'N/A'}</p>
                    <p><strong>License:</strong> ${this.escapeHtml(vet.license_number || 'N/A')}</p>
                </div>
                <div class="card-actions">
                    <button onclick="farmApp.contactVet(${vet.id})" class="btn-primary">Contact</button>
                    <button onclick="farmApp.getDirections(${vet.latitude}, ${vet.longitude})" class="btn-secondary">Directions</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    async findNearbyVets() {
        if (navigator.geolocation) {
            this.showToast('Getting your location...', 'info');
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    const response = await this.makeRequest(`/vets/nearby?lat=${latitude}&lng=${longitude}`);
                    if (response.success) {
                        this.displayVets(response.data || response.vets || []);
                        this.showToast(`Found ${response.data?.length || 0} nearby veterinarians`, 'success');
                    }
                } catch (error) {
                    console.error('Find nearby vets error:', error);
                    this.showToast('Failed to find nearby veterinarians', 'error');
                }
            }, (error) => {
                this.showToast('Location access denied. Please enable location services.', 'error');
            });
        } else {
            this.showToast('Geolocation is not supported by this browser.', 'error');
        }
    }

    showAnimalModal(animal = null) {
        const modal = document.getElementById('animal-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('animal-form');

        if (animal) {
            title.textContent = 'Edit Animal';
            // Populate form with animal data
            Object.keys(animal).forEach(key => {
                const field = document.getElementById(`animal-${key}`);
                if (field) field.value = animal[key];
            });
        } else {
            title.textContent = 'Add New Animal';
            form.reset();
        }

        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('animal-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }

    async handleAnimalSubmit(e) {
        e.preventDefault();
        this.clearErrors('animal-form');

        const animalData = {
            name: document.getElementById('animal-name').value.trim(),
            species: document.getElementById('animal-species').value,
            breed: document.getElementById('animal-breed').value.trim(),
            birth_date: document.getElementById('animal-birth-date').value,
            weight: document.getElementById('animal-weight').value,
            gender: document.getElementById('animal-gender').value,
        };

        if (!animalData.name) {
            this.showFieldError('animal-name', 'Animal name is required');
            return;
        }

        if (!animalData.species) {
            this.showFieldError('animal-species', 'Please select a species');
            return;
        }

        this.setLoading('animal-form', true);

        try {
            const response = await this.makeRequest('/animals', {
                method: 'POST',
                body: JSON.stringify(animalData),
            });

            if (response.success) {
                this.closeModal();
                this.showToast('Animal added successfully!', 'success');
                this.loadAnimals();
            } else {
                this.showToast(response.message || 'Failed to save animal', 'error');
            }
        } catch (error) {
            console.error('Save animal error:', error);
            this.showToast('Failed to save animal', 'error');
        } finally {
            this.setLoading('animal-form', false);
        }
    }

    async makeRequest(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const url = `${this.apiBaseUrl}${endpoint}`;

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        const response = await fetch(url, config);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP ${response.status}`);
        }

        return await response.json();
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${this.escapeHtml(message)}</span>
            </div>
            <button onclick="this.parentElement.remove()" class="toast-close">&times;</button>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-100%)';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    getToastIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-triangle';
            case 'warning': return 'exclamation-circle';
            default: return 'info-circle';
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        this.showToast(`Switched to ${this.currentTheme} mode`, 'info');
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }

    toggleMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        const hamburger = document.getElementById('hamburger');
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    }

    showLoadingScreen() {
        document.getElementById('loading-screen').classList.remove('hidden');
    }

    hideLoadingScreen() {
        document.getElementById('loading-screen').classList.add('hidden');
    }

    refreshDashboard() {
        this.showToast('Refreshing data...', 'info');
        this.loadDashboard();
    }

    logout() {
        localStorage.removeItem('token');
        this.currentUser = null;
        this.showToast('Logged out successfully', 'success');
        this.showAuthSection();
    }

    async checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await this.makeRequest('/auth/verify');
                if (response.success) {
                    this.currentUser = response.user;
                    this.showMainContent();
                    this.loadDashboard();
                } else {
                    this.showAuthSection();
                }
            } catch (error) {
                console.error('Token verification error:', error);
                this.showAuthSection();
            }
        } else {
            this.showAuthSection();
        }
    }

    showAuthSection() {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('main-content').classList.add('hidden');
    }

    showMainContent() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('main-content').classList.remove('hidden');
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    updateDistanceValue(value) {
        document.getElementById('distance-value').textContent = `${value} km`;
    }

    clearFilters() {
        document.getElementById('animal-search').value = '';
        document.getElementById('animal-species-filter').value = '';
        document.getElementById('animal-status-filter').value = '';
        this.loadAnimals();
        this.showToast('Filters cleared', 'info');
    }

    filterAnimals(query) {
        const cards = document.querySelectorAll('.animal-card');
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(query.toLowerCase()) ? 'block' : 'none';
        });
    }

    filterVets(query) {
        const cards = document.querySelectorAll('.vet-card');
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(query.toLowerCase()) ? 'block' : 'none';
        });
    }

    downloadChart(chartType) {
        const canvas = document.getElementById(`${chartType}-chart`);
        if (canvas) {
            const link = document.createElement('a');
            link.download = `${chartType}-chart.png`;
            link.href = canvas.toDataURL();
            link.click();
            this.showToast('Chart downloaded', 'success');
        }
    }

    // Placeholder methods for future implementation
    loadCrops() {
        // TODO: Implement crop loading
        this.showToast('Crop management coming soon!', 'info');
    }

    loadFinancialData() {
        // TODO: Implement financial data loading
        this.showToast('Financial dashboard coming soon!', 'info');
    }

    showCropModal() {
        this.showToast('Crop management coming soon!', 'info');
    }

    showSaleModal() {
        this.showToast('Sales tracking coming soon!', 'info');
    }

    showExpenseModal() {
        this.showToast('Expense tracking coming soon!', 'info');
    }

    exportData() {
        this.showToast('Data export coming soon!', 'info');
    }

    editAnimal(id) {
        this.showToast('Edit animal coming soon!', 'info');
    }

    viewHealthRecords(id) {
        this.showToast('Health records coming soon!', 'info');
    }

    contactVet(id) {
        this.showToast('Contact vet coming soon!', 'info');
    }

    getDirections(lat, lng) {
        window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
    }

    deleteAnimal(id) {
        if (confirm('Are you sure you want to delete this animal?')) {
            this.showToast('Delete animal coming soon!', 'info');
        }
    }
}

// Utility functions
const Utils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    formatDate: (date) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    },

    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Initialize the app
const farmApp = new FarmConnect();

// Make farmApp globally available for onclick handlers
window.farmApp = farmApp;
