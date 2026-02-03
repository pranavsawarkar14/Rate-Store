# Store Rating Web Application

A full-stack web application that allows users to submit ratings for stores registered on the platform. Built with NestJS backend, PostgreSQL database, and React frontend.

## Features

### User Roles
- **System Administrator**: Manage users, stores, and view dashboard statistics
- **Normal User**: Browse stores, submit ratings, and manage their account
- **Store Owner**: View their store's ratings and customer feedback

### Key Functionalities
- User authentication and authorization
- Store management and rating system
- Advanced filtering and sorting
- Form validation with comprehensive rules
- Responsive dashboard interfaces

## Tech Stack

- **Backend**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Frontend**: React with React Router
- **Authentication**: JWT tokens
- **Styling**: Custom CSS

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd store-rating-app
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Database Setup**
   - Create a PostgreSQL database named `store_rating_db`
   - Update database credentials in `backend/.env`

4. **Environment Configuration**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials and JWT secret
   ```

5. **Start the application**
   ```bash
   # From root directory
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:3001
   - Frontend server on http://localhost:3000

## Default Admin Account

To create an admin account, you can use the registration endpoint with role specification or manually insert into the database:

```sql
INSERT INTO users (name, email, password, address, role) 
VALUES (
  'System Administrator Account', 
  'admin@example.com', 
  '$2b$10$hashedpassword', 
  '123 Admin Street, Admin City, AC 12345', 
  'admin'
);
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Users (Admin only)
- `GET /api/users` - List all users with filtering
- `POST /api/users` - Create new user
- `GET /api/users/stats` - Get user statistics
- `PATCH /api/users/password` - Update password

### Stores
- `GET /api/stores` - List all stores with filtering
- `POST /api/stores` - Create new store (Admin only)
- `GET /api/stores/my-store` - Get store for store owner
- `GET /api/stores/stats` - Get store statistics (Admin only)

### Ratings
- `POST /api/ratings` - Submit/update rating (Users only)
- `GET /api/ratings/store/:storeId/user` - Get user's rating for store
- `GET /api/ratings/stats` - Get rating statistics (Admin only)

## Form Validation Rules

- **Name**: 20-60 characters
- **Address**: Maximum 400 characters
- **Password**: 8-16 characters, must include at least one uppercase letter and one special character
- **Email**: Standard email validation
- **Rating**: Integer between 1-5

## Database Schema

### Users Table
- id, name, email, password, address, role, createdAt, updatedAt

### Stores Table
- id, name, email, address, ownerId, createdAt, updatedAt

### Ratings Table
- id, rating, userId, storeId, createdAt, updatedAt
- Unique constraint on (userId, storeId)

## Development

### Backend Development
```bash
cd backend
npm run start:dev
```

### Frontend Development
```bash
cd frontend
npm start
```

### Database Migrations
The application uses TypeORM with synchronize enabled for development. For production, implement proper migrations.

## Production Deployment

1. Set `synchronize: false` in TypeORM configuration
2. Implement proper database migrations
3. Use environment variables for all configuration
4. Enable HTTPS and proper CORS settings
5. Implement rate limiting and security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.