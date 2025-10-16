# Farm Connect - Farm Management Platform

A full-stack farm management platform for tracking animals, crops, finances, and veterinary services with GPS-based vet location finding.

## 🏗️ Tech Stack

### Frontend
- **HTML5, CSS3, JavaScript (ES6+)**
- **Mobile-first responsive design**
- **Chart.js** for data visualizations
- **Font Awesome** for icons

### Backend
- **Node.js** with **Express.js**
- **JWT** for authentication
- **CORS** enabled for cross-origin requests

### Database & Authentication
- **Supabase** (PostgreSQL + Auth + Storage)
- **Row Level Security (RLS)** for data isolation

## 🚀 Features

### 👥 User Management
- **Multi-role authentication**: Farmer, Manager, Veterinarian, Accountant
- **JWT-based authentication** via Supabase Auth
- **Secure user sessions** with automatic token refresh

### 🐄 Animal Management
- **Complete CRUD operations** for livestock
- **Health record tracking** linked to veterinarians
- **Calf management** with parent-animal relationships
- **Real-time health monitoring** and treatment history

### 🌾 Crop Management
- **Planting and harvest tracking**
- **Growth monitoring** and yield recording
- **Disease and treatment records**
- **Pesticide usage logging**

### 🧑‍⚕️ Veterinary Services
- **GPS-based vet location finder**
- **Veterinarian directory** with specialties
- **Nearby vet search** with distance calculations
- **Emergency contact system**

### 💰 Financial Management
- **Sales and expense tracking**
- **Automated profit & loss reports**
- **Customer debt management**
- **CSV/PDF data export capabilities**

### 📊 Analytics & Reporting
- **Interactive dashboards** with real-time data
- **Financial charts** and trend analysis
- **Animal health summaries**
- **Export functionality** for accounting

## 🗄️ Database Schema

### Core Tables
- `users` - User profiles with roles
- `animals` - Livestock information
- `calves` - Calf records linked to parents
- `animal_health_records` - Veterinary treatments
- `crops` - Crop planting and harvest data
- `crop_health_records` - Crop treatment logs
- `vets` - Veterinarian profiles with GPS locations
- `sales` - Financial sales records
- `expenses` - Business expense tracking
- `customers` - Client information and debt balances
- `audit_logs` - Complete activity tracking

## 🛠️ Installation & Setup

### 1. Supabase Setup

1. **Create a Supabase project**:
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Wait for project initialization

2. **Run the database schema**:
   ```sql
   -- Execute the contents of database-schema.sql in your Supabase SQL editor
   ```

3. **Get your credentials**:
   - Go to Settings > API
   - Copy your project URL and anon key

4. **Configure environment variables**:
   ```bash
   SUPABASE_URL=your-supabase-url
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   DATABASE_URL=your-database-connection-string
   JWT_SECRET=your-jwt-secret-here
   ```

### 2. Backend Setup

1. **Install dependencies**:
   ```bash
   cd farm360-backend
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

3. **Start the server**:
   ```bash
   npm start
   # Server runs on http://localhost:3000
   ```

### 3. Frontend Setup

1. **Open in browser**:
   ```bash
   # Simply open index.html in your browser
   # Or serve with a local server:
   npx serve farm360-frontend
   ```

2. **Configure API endpoint**:
   - Update `apiBaseUrl` in `app.js` if needed

## 🚀 Deployment

### Vercel Deployment (Recommended)

#### Backend
1. **Connect to GitHub**:
   ```bash
   # Push your code to GitHub first
   git add .
   git commit -m "Initial Farm Connect setup"
   git push origin main
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Set root directory to `farm360-backend`
   - Add environment variables in Vercel dashboard

3. **Environment Variables for Vercel**:
   ```env
   SUPABASE_URL=your-supabase-url
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   JWT_SECRET=your-jwt-secret
   ```

#### Frontend
1. **Deploy frontend**:
   - Create separate Vercel project for frontend
   - Set root directory to `farm360-frontend`
   - Update API base URL in `app.js`

### Alternative: Render Deployment

For long-running backend processes:

```bash
# Deploy to Render
# Connect your GitHub repo to Render
# Use the following build settings:
# Build Command: npm install
# Start Command: npm start
```

## 📱 Usage

### Getting Started

1. **Create an account**:
   - Choose your role (Farmer, Manager, Vet, Accountant)
   - Complete registration

2. **Set up your farm**:
   - Add your animals with details
   - Register crops and planting information
   - Set up customer information

3. **Daily operations**:
   - Log animal health checks
   - Record crop treatments
   - Track sales and expenses

### Key Features Walkthrough

#### Animal Management
- **Add animals** with species, breed, birth date
- **Track health** with veterinarian visits
- **Monitor growth** with weight tracking
- **Manage calves** with parent relationships

#### Financial Tracking
- **Record sales** with customer details
- **Log expenses** by category
- **Generate reports** for tax season
- **Export data** for accounting software

#### Veterinary Services
- **Find nearby vets** using GPS
- **Contact veterinarians** directly
- **Schedule appointments** through the platform
- **Track treatment history**

## 🔒 Security

- **Row Level Security (RLS)** ensures data isolation
- **JWT tokens** for secure API authentication
- **Input validation** on all endpoints
- **Audit logging** for complete traceability
- **CORS** configured for cross-origin safety

## 🔧 Development

### Project Structure
```
farm-connect/
├── farm360-backend/          # Node.js/Express API
│   ├── services/            # Business logic services
│   ├── server.js           # Main server file
│   └── package.json        # Dependencies
├── farm360-frontend/        # HTML/CSS/JavaScript frontend
│   ├── index.html          # Main page
│   ├── styles.css          # Styling
│   └── app.js              # Frontend logic
└── database-schema.sql     # Database setup script
```

### API Endpoints

#### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/verify` - Token verification

#### Animals
- `GET /animals` - List user's animals
- `POST /animals` - Add new animal
- `GET /animals/:id` - Get animal details
- `PUT /animals/:id` - Update animal
- `DELETE /animals/:id` - Remove animal
- `POST /animals/:id/health` - Add health record
- `GET /animals/:id/health` - Get health history

#### Veterinarians
- `GET /vets` - List all veterinarians
- `GET /vets/nearby?lat=X&lng=Y` - Find nearby vets

#### Financial
- `GET /reports/profit-loss` - Generate P&L report
- `GET /export/sales.csv` - Export sales data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team

## 🎯 Roadmap

### Version 2.0
- [ ] Mobile app (React Native)
- [ ] Offline data synchronization
- [ ] Advanced analytics with ML insights
- [ ] Integration with IoT farm sensors

### Version 3.0
- [ ] Multi-farm management
- [ ] Supply chain tracking
- [ ] Weather integration
- [ ] Automated reporting to regulatory bodies

---

**Built with ❤️ for modern farmers**
