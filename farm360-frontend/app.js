// Farm Connect Frontend JavaScript
class FarmConnect {
    constructor() {
        this.currentUser = null;
        this.apiBaseUrl = window.ENV?.API_BASE_URL || 'http://localhost:3000'; // Backend server URL - set via environment variable for deployment
        this.initializeApp();
    }

    initializeApp() {
        this.setupEventListeners();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Auth tabs
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchAuthTab(tab.dataset.tab));
        });

        // Auth forms
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());

        // Mobile menu toggle
        document.querySelector('.hamburger').addEventListener('click', () => this.toggleMobileMenu());

        // Modal
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('animal-modal')) {
                this.closeModal();
            }
        });

        // Dashboard actions
        document.getElementById('add-animal-btn').addEventListener('click', () => this.showAnimalModal());
        document.getElementById('add-crop-btn').addEventListener('click', () => this.showCropModal());
        document.getElementById('find-nearby-vets-btn').addEventListener('click', () => this.findNearbyVets());
        document.getElementById('add-sale-btn').addEventListener('click', () => this.showSaleModal());
        document.getElementById('add-expense-btn').addEventListener('click', () => this.showExpenseModal());
        document.getElementById('export-data-btn').addEventListener('click', () => this.exportData());

        // Animal form
        document.getElementById('animal-form').addEventListener('submit', (e) => this.handleAnimalSubmit(e));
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
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                this.currentUser = data.user;
                localStorage.setItem('token', data.token);
                this.showMainContent();
                this.loadDashboard();
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Login failed. Please try again.');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const role = document.getElementById('user-role').value;

        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password, role }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Account created successfully! Please login.');
                this.switchAuthTab('login');
            } else {
                alert(data.message || 'Signup failed');
            }
        } catch (error) {
            console.error('Signup error:', error);
            alert('Signup failed. Please try again.');
        }
    }

    handleNavigation(e) {
        e.preventDefault();
        const section = e.target.getAttribute('href').substring(1);

        // Hide all sections
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.add('hidden'));

        // Show selected section
        document.getElementById(section).classList.remove('hidden');

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        e.target.classList.add('active');

        // Load section data
        this.loadSection(section);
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
        try {
            // Load dashboard statistics
            const [animalsRes, cropsRes, financialRes] = await Promise.all([
                fetch(`${this.apiBaseUrl}/animals`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                }),
                fetch(`${this.apiBaseUrl}/crops`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                }),
                fetch(`${this.apiBaseUrl}/reports/profit-loss`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                })
            ]);

            if (animalsRes.ok) {
                const animals = await animalsRes.json();
                document.getElementById('total-animals').textContent = animals.length;
            }

            if (cropsRes.ok) {
                const crops = await cropsRes.json();
                document.getElementById('total-crops').textContent = crops.length;
            }

            if (financialRes.ok) {
                const financial = await financialRes.json();
                document.getElementById('total-income').textContent = `$${financial.totalIncome || 0}`;
                document.getElementById('profit-loss').textContent = `$${financial.profit || 0}`;
            }

            this.loadCharts();
        } catch (error) {
            console.error('Dashboard load error:', error);
        }
    }

    loadCharts() {
        // Income vs Expenses Chart
        const incomeCtx = document.getElementById('income-expense-chart').getContext('2d');
        new Chart(incomeCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Income',
                    data: [1200, 1900, 3000, 5000, 2000, 3000],
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                }, {
                    label: 'Expenses',
                    data: [1000, 1500, 2000, 2500, 1800, 2200],
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        // Animal Health Chart
        const healthCtx = document.getElementById('animal-health-chart').getContext('2d');
        new Chart(healthCtx, {
            type: 'doughnut',
            data: {
                labels: ['Healthy', 'Under Treatment', 'Critical'],
                datasets: [{
                    data: [65, 25, 10],
                    backgroundColor: ['#27ae60', '#f39c12', '#e74c3c']
                }]
            },
            options: {
                responsive: true
            }
        });
    }

    async loadAnimals() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/animals`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.ok) {
                const animals = await response.json();
                this.displayAnimals(animals);
            }
        } catch (error) {
            console.error('Load animals error:', error);
        }
    }

    displayAnimals(animals) {
        const container = document.getElementById('animals-list');
        container.innerHTML = '';

        if (animals.length === 0) {
            container.innerHTML = '<p>No animals found. Add your first animal!</p>';
            return;
        }

        animals.forEach(animal => {
            const card = document.createElement('div');
            card.className = 'animal-card';
            card.innerHTML = `
                <h3>${animal.name}</h3>
                <p><strong>Species:</strong> ${animal.species}</p>
                <p><strong>Breed:</strong> ${animal.breed || 'N/A'}</p>
                <p><strong>Birth Date:</strong> ${animal.birth_date || 'N/A'}</p>
                <p><strong>Weight:</strong> ${animal.weight || 'N/A'} kg</p>
                <div class="card-actions">
                    <button onclick="farmApp.editAnimal(${animal.id})" class="btn-secondary">Edit</button>
                    <button onclick="farmApp.viewHealthRecords(${animal.id})" class="btn-secondary">Health</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    async loadVets() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/vets`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.ok) {
                const vets = await response.json();
                this.displayVets(vets);
            }
        } catch (error) {
            console.error('Load vets error:', error);
        }
    }

    displayVets(vets) {
        const container = document.getElementById('vets-list');
        container.innerHTML = '';

        if (vets.length === 0) {
            container.innerHTML = '<p>No veterinarians found.</p>';
            return;
        }

        vets.forEach(vet => {
            const card = document.createElement('div');
            card.className = 'vet-card';
            card.innerHTML = `
                <h3>${vet.name}</h3>
                <p><strong>Specialty:</strong> ${vet.specialty || 'General'}</p>
                <p><strong>Phone:</strong> ${vet.phone}</p>
                <p><strong>Email:</strong> ${vet.email}</p>
                <p><strong>Distance:</strong> ${vet.distance || 'N/A'} km</p>
                <button onclick="farmApp.contactVet(${vet.id})" class="btn-primary">Contact</button>
            `;
            container.appendChild(card);
        });
    }

    async findNearbyVets() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                
                try {
                    const response = await fetch(`${this.apiBaseUrl}/vets?near=${latitude},${longitude}`, {
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                    });

                    if (response.ok) {
                        const vets = await response.json();
                        this.displayVets(vets);
                    }
                } catch (error) {
                    console.error('Find nearby vets error:', error);
                }
            });
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    }

    showAnimalModal(animal = null) {
        const modal = document.getElementById('animal-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('animal-form');

        if (animal) {
            title.textContent = 'Edit Animal';
            // Populate form with animal data
            document.getElementById('animal-name').value = animal.name;
            document.getElementById('animal-species').value = animal.species;
            document.getElementById('animal-breed').value = animal.breed;
            document.getElementById('animal-birth-date').value = animal.birth_date;
            document.getElementById('animal-weight').value = animal.weight;
        } else {
            title.textContent = 'Add Animal';
            form.reset();
        }

        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('animal-modal').style.display = 'none';
    }

    async handleAnimalSubmit(e) {
        e.preventDefault();
        const animalData = {
            name: document.getElementById('animal-name').value,
            species: document.getElementById('animal-species').value,
            breed: document.getElementById('animal-breed').value,
            birth_date: document.getElementById('animal-birth-date').value,
            weight: document.getElementById('animal-weight').value,
        };

        try {
            const response = await fetch(`${this.apiBaseUrl}/animals`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(animalData),
            });

            if (response.ok) {
                this.closeModal();
                this.loadAnimals();
            } else {
                alert('Failed to save animal');
            }
        } catch (error) {
            console.error('Save animal error:', error);
            alert('Failed to save animal');
        }
    }

    logout() {
        localStorage.removeItem('token');
        this.currentUser = null;
        this.showAuthSection();
    }

    checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            // Verify token with backend
            this.verifyToken(token);
        } else {
            this.showAuthSection();
        }
    }

    async verifyToken(token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/verify`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                this.currentUser = data.user;
                this.showMainContent();
                this.loadDashboard();
            } else {
                this.showAuthSection();
            }
        } catch (error) {
            console.error('Token verification error:', error);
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

    toggleMobileMenu() {
        const navMenu = document.querySelector('.nav-menu');
        navMenu.classList.toggle('active');
    }

    // Placeholder methods for future implementation
    loadCrops() { /* TODO */ }
    loadFinancialData() { /* TODO */ }
    showCropModal() { /* TODO */ }
    showSaleModal() { /* TODO */ }
    showExpenseModal() { /* TODO */ }
    exportData() { /* TODO */ }
    editAnimal(id) { /* TODO */ }
    viewHealthRecords(id) { /* TODO */ }
    contactVet(id) { /* TODO */ }
}

// Initialize the app
const farmApp = new FarmConnect();
