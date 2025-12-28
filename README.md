# Educational Quiz Game

A comprehensive web-based educational quiz game built with React.js frontend and Node.js backend, featuring user authentication, multiple subjects, scoring system, and monetization-ready architecture.

## Features

### 🎯 Core Features
- **User Authentication**: Secure registration and login system
- **Multiple Subjects**: Math, History, Science, and more
- **Interactive Quiz Interface**: Multiple-choice questions with 4 options
- **Real-time Scoring**: Immediate feedback on correct/incorrect answers
- **Progress Tracking**: User statistics and quiz history
- **Leaderboard**: Global and subject-specific rankings

### 💰 Monetization Ready
- **Premium Content**: Subscription-based access to advanced question packs
- **User Subscriptions**: Track premium access and expiration
- **Question Packs**: Organized content with pricing tiers
- **Scalable Architecture**: Ready for payment integration

### 🎨 User Experience
- **Responsive Design**: Works on desktop and mobile devices
- **Smooth Animations**: CSS animations for feedback and transitions
- **Timer System**: 30-second countdown per question
- **Visual Feedback**: Color-coded correct/incorrect answers
- **Progress Indicators**: Real-time quiz progress tracking

## Technology Stack

### Frontend
- **React.js 18**: Modern React with hooks and context
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **CSS3**: Custom styling with animations and responsive design

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **PostgreSQL**: Relational database
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **Helmet**: Security middleware
- **Rate Limiting**: API protection

### Database Schema
- **Users**: Authentication and profile data
- **Subjects**: Quiz categories (free/premium)
- **Questions**: Quiz content with multiple choice options
- **Question Packs**: Monetization structure
- **Quiz Sessions**: User progress tracking
- **User Answers**: Detailed answer history
- **Subscriptions**: Premium access management

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 12+
- Docker and Docker Compose (for containerized deployment)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quiz-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy backend environment template
   cp backend/env.example backend/.env
   
   # Edit backend/.env with your database credentials
   ```

4. **Initialize the database**
   ```bash
   cd backend
   npm run init-db
   ```

5. **Start the development servers**
   ```bash
   # From the root directory
   npm run dev
   ```

   This will start:
   - Backend API on http://localhost:5000
   - Frontend React app on http://localhost:3000

### Docker Deployment

1. **Build and start all services**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:5000
   - Database: localhost:5432

3. **Stop services**
   ```bash
   docker-compose down
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Quiz System
- `GET /api/quiz/subjects` - Get all subjects
- `GET /api/quiz/questions?subjectId=X&limit=10` - Get questions for subject
- `POST /api/quiz/submit` - Submit quiz answers
- `GET /api/quiz/history` - Get user quiz history
- `GET /api/quiz/leaderboard` - Get leaderboard data

## Project Structure

```
quiz-game/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   └── quiz.js              # Quiz system routes
│   ├── scripts/
│   │   ├── init-db.js           # Database initialization
│   │   └── init-db.sql          # SQL schema and data
│   ├── Dockerfile               # Backend container config
│   ├── package.json
│   └── server.js                # Express server
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js        # Navigation component
│   │   │   ├── Login.js         # Login form
│   │   │   ├── Register.js     # Registration form
│   │   │   ├── Dashboard.js    # Main dashboard
│   │   │   ├── Quiz.js         # Quiz interface
│   │   │   ├── Results.js      # Results display
│   │   │   └── Leaderboard.js  # Leaderboard
│   │   ├── contexts/
│   │   │   └── AuthContext.js  # Authentication context
│   │   ├── App.js              # Main app component
│   │   ├── App.css             # App styles
│   │   ├── index.js            # React entry point
│   │   └── index.css           # Global styles
│   ├── Dockerfile              # Frontend container config
│   ├── nginx.conf              # Nginx configuration
│   └── package.json
├── docker-compose.yml          # Multi-container setup
├── package.json                # Root package.json
└── README.md
```

## Deployment on Linux Server

### 1. Server Preparation
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Application Deployment
```bash
# Clone repository
git clone <your-repo-url>
cd quiz-game

# Set environment variables
export JWT_SECRET="your-super-secret-jwt-key"
export DB_PASSWORD="your-secure-database-password"

# Start services
docker-compose up -d

# Check status
docker-compose ps
```

### 3. Production Configuration
- Update `docker-compose.yml` with production environment variables
- Configure reverse proxy (Nginx) for SSL termination
- Set up database backups
- Configure monitoring and logging

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: API protection against abuse
- **CORS Configuration**: Cross-origin request security
- **Helmet.js**: Security headers and protection
- **Input Validation**: Server-side validation for all inputs

## Performance Optimizations

- **Database Indexing**: Optimized queries for better performance
- **Connection Pooling**: Efficient database connections
- **Static Asset Caching**: Nginx caching for frontend assets
- **Gzip Compression**: Reduced bandwidth usage
- **Health Checks**: Container health monitoring

## Future Enhancements

- **Payment Integration**: Stripe/PayPal for subscription payments
- **Advanced Analytics**: Detailed user performance metrics
- **Mobile App**: React Native mobile application
- **Real-time Features**: WebSocket for live competitions
- **AI Integration**: Personalized question recommendations
- **Multi-language Support**: Internationalization
- **Advanced Reporting**: Detailed progress reports and insights

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ for educational purposes**





