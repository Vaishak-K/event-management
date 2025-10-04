# Event Management System

A full-stack event management system built with FastAPI and Next.js 15, featuring event creation, attendee registration, and real-time capacity management.

## 🏗️ Architecture

### Backend (FastAPI)

- **Clean Architecture** with separation of concerns
- **Async/await** for optimal performance
- **SQLAlchemy ORM** with SQLite
- **Pydantic** for data validation

### Frontend (Next.js 15)

- **App Router** architecture
- **Shadcn UI** components
- **TypeScript** for type safety
- **Real-time updates** with refresh mechanism

## 🚀 Setup Instructions

### Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL (or SQLite for development)

### Backend Setup

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Create virtual environment:**

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**

   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

5. **Start the server:**

   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

API will be available at: [http://localhost:8000](http://localhost:8000)  
Swagger docs at: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend Setup

1. **Navigate to frontend directory:**

   ```bash
   cd frontend
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   ```

3. **Configure environment:**

   ```bash
   cp .env.local.example .env.local
   # Edit if needed (default: http://localhost:8000)
   ```

4. **Start development server:**

   ```bash
   pnpm run dev
   ```

Frontend will be available at: [http://localhost:3000](http://localhost:3000)

## 📚 API Documentation

### Endpoints

1. **Create Event**

   ```http
   POST /events/
   Content-Type: application/json

   {
     "name": "Tech Conference 2024",
     "location": "Mumbai Convention Center",
     "start_time": "2024-06-15T10:00:00+05:30",
     "end_time": "2024-06-15T18:00:00+05:30",
     "max_capacity": 500
   }
   ```

2. **Get All Events**

   ```http
   GET /events/
   ```

3. **Register Attendee**

   ```http
   POST /events/{event_id}/register
   Content-Type: application/json

   {
     "name": "John Doe",
     "email": "john.doe@example.com"
   }
   ```

4. **Get Attendees (Paginated)**

   ```http
   GET /events/{event_id}/attendees?page=1&page_size=10
   ```

### Sample cURL Requests

```bash
# Create an event
curl -X POST http://localhost:8000/events/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "DevOps Workshop",
    "location": "Bangalore Tech Park",
    "start_time": "2024-07-20T09:00:00+05:30",
    "end_time": "2024-07-20T17:00:00+05:30",
    "max_capacity": 50
  }'

# Get all events
curl http://localhost:8000/events/

# Register attendee
curl -X POST http://localhost:8000/events/1/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane.smith@example.com"
  }'

# Get attendees with pagination
curl "http://localhost:8000/events/1/attendees?page=1&page_size=10"
```

## 🧪 Running Tests

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Run tests:**

   ```bash
   pytest tests/ -v
   ```

## 🔒 Edge Cases Handled

### Capacity Management

- Prevents overbooking
- Real-time capacity updates
- Atomic operations for concurrent registrations

### Duplicate Prevention

- Database-level unique constraint
- Email validation per event

### Validation

- Event dates must be in future
- End time must be after start time
- Email format validation
- Capacity must be positive

### Error Handling

- Meaningful error messages
- Proper HTTP status codes
- Graceful failure handling
