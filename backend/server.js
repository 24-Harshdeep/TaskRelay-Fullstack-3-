import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import passport from 'passport';
import connectDB from './config/db.js';
import { Server } from 'socket.io';
import setupSocket from './services/socketService.js';
import { initReminders } from './services/reminderService.js';
import configurePassport from './config/passport.js';

// --- Import API routes ---
import authRoutes from './routes/auth.js';
import taskRoutes from './routes/Tasks.js';
import userRoutes from './routes/users.js';
import groupsRoutes from './routes/groups.js';
import debugRoutes from './routes/debug.js';

// --- Initial Setup ---
// Load .env relative to this file (so starting node from repo root still loads backend/.env)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });
connectDB();
configurePassport(passport);

// --- Initialize Express app and HTTP server ---
const app = express();
const server = http.createServer(app);

// --- CORS Configuration ---
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5174';
const corsOptions = {
  origin: FRONTEND_URL,
  credentials: true,
};

// --- Middleware ---
app.use(cors(corsOptions));
const io = new Server(server, {
  cors: corsOptions
});
// Make io available on req so controllers can emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// --- Content Security Policy (dev-friendly) ---
// Some OAuth or Chrome DevTools requests may be blocked by an overly strict CSP.
// Add a relaxed dev CSP to allow connect-src to the frontend, backend and Google auth endpoints.
app.use((req, res, next) => {
  const policy = [
    "default-src 'self' 'unsafe-inline' data:",
    `connect-src 'self' http://localhost:5001 ${FRONTEND_URL} ws://localhost:5001 https://accounts.google.com https://www.googleapis.com`,
    "img-src 'self' data: https://lh3.googleusercontent.com",
    "frame-src https://accounts.google.com https://accounts.google.com/",
    "script-src 'self' 'unsafe-inline' https://accounts.google.com https://www.google.com",
  ].join('; ');
  res.setHeader('Content-Security-Policy', policy);
  next();
});

// --- Passport & Session Middleware (for OAuth) ---
app.use(session({
    secret: process.env.SESSION_SECRET || 'a_very_secure_default_secret',
    resave: false,
    saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/debug', debugRoutes);

// --- Socket.io Connection ---
// Initialize socket handlers
setupSocket(io);

// Initialize reminders for tasks with pending reminderTime
initReminders(io).catch((e) => console.error('Failed to init reminders', e));

// --- Server Startup ---
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Global handlers for easier debugging during development
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception thrown:', err);
  process.exit(1);
});