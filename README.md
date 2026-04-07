# Health Care Assistant Chatbot (MERN)

A complete MERN stack healthcare assistant with patient, doctor, and super admin workflows, chatbot support, medication alerts, notifications, and strict RBAC.

## Project Structure

- `server` - Node.js + Express + MongoDB backend
- `client` - React + Tailwind frontend

## Features Implemented

1. JWT auth with bcrypt password hashing
2. Role-based access control: `patient`, `doctor`, `super_admin`
3. Patient registration + dedicated doctor registration flow
4. Doctor approval workflow (pending/approved/rejected)
5. Chatbot with Groq API integration (AI-only, server-side)
6. Voice input support (Web Speech API)
7. Advanced appointments with doctor assignment and status control
8. Advanced medications with multi-time schedule and reminder alerts
9. Notification center (read/unread and mark-all-read)
10. Super admin control center (users, doctors, chats, meds, appointments, logs)

## Default Super Admin Doctor

Automatically created on server start (if missing):

- Name: `Abhinav Raj`
- Email: `abhinavraj13112005@gmail.com`
- Password: `Abhinavraj@1234`
- Role: `super_admin`

If this user already exists, duplicate creation is prevented.

## Backend Setup

### 1) Install dependencies

```bash
cd server
npm install
```

### 2) Environment file

Create `.env` in `server` using `.env.example`.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/healthcare_assistant
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=replace_with_groq_api_key
```

### 3) Seed sample data (optional)

```bash
npm run seed
```

### 4) Run backend

```bash
npm run dev
```

or

```bash
npm start
```

## Frontend Setup

### 1) Install dependencies

```bash
cd client
npm install
```

### 2) Environment file

Create `.env` in `client` using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

### 3) Run frontend

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Exact Run Flow (Fresh Start)

```bash
# Terminal 1
cd server
npm install
npm run seed
npm run dev

# Terminal 2
cd client
npm install
npm run dev
```

## Windows CMD Commands

Use Command Prompt (cmd.exe) with 2 terminals.

### Terminal 1 (Backend)

```cmd
cd /d D:\MicroLand\server
npm install
if not exist .env copy .env.example .env
npm run seed
npm run dev
```

### Terminal 2 (Frontend)

```cmd
cd /d D:\MicroLand\client
npm install
if not exist .env copy .env.example .env
npm run dev
```

### Open in browser

```cmd
start http://localhost:5173
```

## Sample Test Data

Seed command creates users:

- Email: `john@health.com` Password: `Password123`
- Email: `sara@health.com` Password: `Password123`
- Doctor Email: `allen@health.com` Password: `Password123`

Auto-seeded on backend startup:

- Super Admin Email: `abhinavraj13112005@gmail.com` Password: `Abhinavraj@1234`

Includes seeded:

- patient records
- appointment
- medication schedule
- chat history

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### User

- `GET /api/user/profile`
- `GET /api/user/records`
- `POST /api/user/records`
- `PUT /api/user/records/:recordId`
- `DELETE /api/user/records/:recordId`

### Chat

- `POST /api/chat`
- `GET /api/chat/history`
- `DELETE /api/chat/clear`

### Appointments

- `POST /api/appointments`
- `GET /api/appointments`
- `GET /api/appointments/doctors`
- `PUT /api/appointments/:id`
- `DELETE /api/appointments/:id`

### Medications

- `POST /api/medications`
- `GET /api/medications`
- `GET /api/medications/reminders`
- `PUT /api/medications/:id`
- `DELETE /api/medications/:id`

### Admin (Super Admin Only)

- `GET /api/admin/dashboard`
- `GET /api/admin/activity-logs`
- `GET /api/admin/all-doctors`
- `PUT /api/admin/approve-doctor/:id`
- `GET /api/admin/all-patients`
- `GET /api/admin/patients`
- `GET /api/admin/patient/:id`
- `DELETE /api/admin/patient/:id`
- `PUT /api/admin/users/:id`
- `DELETE /api/admin/users/:id`
- `GET /api/admin/chats`
- `GET /api/admin/appointments`
- `PUT /api/admin/appointments/:id`
- `DELETE /api/admin/appointments/:id`
- `GET /api/admin/medications`
- `POST /api/admin/medications`
- `PUT /api/admin/medications/:id`
- `DELETE /api/admin/medications/:id`

### Doctor

- `POST /api/doctor/register`
- `GET /api/doctor/patients`
- `GET /api/doctor/patients/:id`
- `GET /api/doctor/appointments`
- `PUT /api/doctor/approve-appointment/:id`
- `PUT /api/doctor/update-appointment/:id`

### Notifications

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

## Postman Testing Examples

Use `Authorization` header for protected routes:

- Key: `Authorization`
- Value: `Bearer <JWT_TOKEN>`

### 1) Register

`POST http://localhost:5000/api/auth/register`

```json
{
  "name": "Alex Patient",
  "email": "alex@example.com",
  "password": "Password123"
}
```

### 2) Login

`POST http://localhost:5000/api/auth/login`

```json
{
  "email": "john@health.com",
  "password": "Password123"
}
```

### 3) Profile

`GET http://localhost:5000/api/user/profile`

### 4) Send Chat Message

`POST http://localhost:5000/api/chat`

```json
{
  "message": "I have mild fever and headache"
}
```

### 5) Chat History

`GET http://localhost:5000/api/chat/history`

### 5.1) Clear Chat History

`DELETE http://localhost:5000/api/chat/clear`

### 6) Book Appointment

`POST http://localhost:5000/api/appointments`

```json
{
  "doctorId": "<APPROVED_DOCTOR_ID>",
  "date": "2026-05-10T10:30:00.000Z",
  "reason": "Routine checkup",
  "notes": "Mild headache for 3 days"
}
```

Use `GET /api/appointments/doctors` to fetch approved doctor IDs.

### 7) List Appointments

`GET http://localhost:5000/api/appointments`

### 8) Add Medication

`POST http://localhost:5000/api/medications`

```json
{
  "medicineName": "Metformin",
  "dosage": "500mg",
  "frequency": "daily",
  "time": ["09:00", "21:00"],
  "startDate": "2026-05-10T00:00:00.000Z",
  "endDate": null,
  "instructions": "After breakfast"
}
```

### 9) Check Due Reminders

`GET http://localhost:5000/api/medications/reminders`

### 10) Doctor Registration

`POST http://localhost:5000/api/doctor/register`

```json
{
  "name": "Dr. Priya Sharma",
  "email": "priya@health.com",
  "password": "Password123",
  "specialization": "Cardiology",
  "experience": 7
}
```

Doctor login is blocked until super admin approval.

### 11) Notifications

`GET http://localhost:5000/api/notifications`

## Notes

- Chatbot is AI-only. If `GROQ_API_KEY` is missing or Groq API fails, the chatbot returns a temporary AI-unavailable message.
- API keys are only used on backend (`process.env`) and are never exposed to frontend.
- Medication reminders run every minute on the server and also store alerts in the database.
- Voice input requires a browser with Web Speech API support (Chrome recommended).
- RBAC is enforced with roles: `patient`, `doctor`, `super_admin`.
- Only `super_admin` can access `/api/admin/*` routes.
- Doctors can log in only after approval (`doctorStatus = approved`).
