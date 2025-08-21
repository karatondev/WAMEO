// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const sessionRoutes = require('./routes/session');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['polling'],
    upgrade: false
});

app.use(cors({
    origin: 'http://localhost:3000', // your React app's origin
    credentials: true // enable set cookie
}));

// app.use(cors());
app.use(express.json());

app.use('/api/sessions', sessionRoutes);

app.set('io', io);

mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions').then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

server.listen(5000, () => {
    console.log('Server is running on port 5000');
});
