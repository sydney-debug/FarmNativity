const express = require('express');
const cors = require('cors');
require('dotenv').config();

const AuthService = require('./services/AuthService');
const AnimalService = require('./services/AnimalService');
const VetService = require('./services/VetService');
const FinancialService = require('./services/FinancialService');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize services
const authService = new AuthService();
const animalService = new AnimalService();
const vetService = new VetService();
const financialService = new FinancialService();

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    try {
        const result = await authService.verifyToken(token);
        if (result.success) {
            req.user = result.user;
            next();
        } else {
            res.status(403).json({ message: 'Invalid token' });
        }
    } catch (error) {
        res.status(403).json({ message: 'Token verification failed' });
    }
};

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'Farm Connect Backend API' });
});

// Auth routes
app.post('/auth/signup', async (req, res) => {
    try {
        const result = await authService.signup(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.post('/auth/login', async (req, res) => {
    try {
        const result = await authService.login(req.body);
        res.json(result);
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
});

app.post('/auth/verify', authenticateToken, (req, res) => {
    res.json({ success: true, user: req.user });
});

// Animals routes
app.get('/animals', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.getAnimals(req.user.id);
        res.json(result.animals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/animals', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.createAnimal(req.body, req.user.id);
        res.status(201).json(result.animal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/animals/:id', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.getAnimalById(req.params.id, req.user.id);
        res.json(result.animal);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
});

app.put('/animals/:id', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.updateAnimal(req.params.id, req.body, req.user.id);
        res.json(result.animal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete('/animals/:id', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.deleteAnimal(req.params.id, req.user.id);
        res.json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.post('/animals/:id/health', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.addHealthRecord(req.params.id, req.body, req.user.id);
        res.status(201).json(result.healthRecord);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/animals/:id/health', authenticateToken, async (req, res) => {
    try {
        const result = await animalService.getHealthRecords(req.params.id, req.user.id);
        res.json(result.healthRecords);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
});

// Vets routes
app.get('/vets', authenticateToken, async (req, res) => {
    try {
        const result = await vetService.getVets(req.user.id);
        res.json(result.vets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/vets/nearby', async (req, res) => {
    try {
        const { lat, lng, radius = 50 } = req.query;
        const result = await vetService.findNearbyVets(parseFloat(lat), parseFloat(lng), parseFloat(radius));
        res.json(result.vets);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Reports routes
app.get('/reports/profit-loss', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const result = await financialService.getProfitLossReport(req.user.id, startDate, endDate);
        res.json(result.report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Export routes
app.get('/export/sales.csv', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const result = await financialService.exportSalesCSV(req.user.id, startDate, endDate);

        // Set CSV headers
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="sales-export.csv"');

        // Convert array of arrays to CSV string
        const csvContent = result.csvData.map(row => row.map(field => `"${field}"`).join(',')).join('\n');
        res.send(csvContent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
