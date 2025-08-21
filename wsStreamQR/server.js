require('events').EventEmitter.defaultMaxListeners = 100;

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const Logger = require('./util/Logger');
const socketHandler = require('./routes/socketHandler');
const config = require('./config');

const app = express();
const socketServer = http.createServer(app);
const io = new Server(socketServer, {
    cors: {
        origin: config.CORS_ORIGIN,
        methods: ["GET", "POST"],
        credentials: true
    },
    path: "/socket.io",
});

socketHandler(io);

mongoose.connect(config.MONGO_URI)
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

socketServer.listen(config.SOCKET_PORT, () => {
    Logger.info(null, `Socket.io Server is running on http://127.0.0.1:${config.SOCKET_PORT}`);
});
