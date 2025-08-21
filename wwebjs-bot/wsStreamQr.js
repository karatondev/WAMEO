require('events').EventEmitter.defaultMaxListeners = 100;
// require('events').EventEmitter.prototype._maxListeners = 100;

const mongoose = require('mongoose');
const WWebQR = require('./models/WwebQR');
const Logger = require('./util/Logger');
const express = require('express');
const app = express();

const SOCKET_PORT = 9001;

const socketServer = require('http').createServer(app);
const { Server } = require('socket.io');
const io = new Server(socketServer, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
    },
    path: "/socket.io",
});

io.on('connection', async socket => {
    Logger.info(null, "SOCKET IS READY...");
    socket.emit('message', 'Connecting to Whatsapp server ......');

    // Example: Emit data when database changes
    WWebQR.watch().on('change', (change) => {
        if (change.operationType === 'insert') {
            const fDocument = change.fullDocument;
            const sessionId = fDocument.sessionId;
            if (fDocument.isAuthenticated && fDocument.authStatus === 1) {
                const msg = 'Your device is ready to use';
                socket.emit('message', {sessionId, msg});
                Logger.info(sessionId, 'Device session is ready');
            }
            else if (fDocument.isAuthenticated && fDocument.authStatus === 2) {
                const msg = 'Successfully authenticated';
                socket.emit('message', {sessionId, msg});
                Logger.info(sessionId, 'AUTHENTICATED');
            }
            else if (!fDocument.isAuthenticated) {
                const url = fDocument.qrUrl;
                const msg = 'Scan the QR CODE';
                socket.emit('message', {sessionId, msg});
                socket.emit('qr', {sessionId, url});
                Logger.info(sessionId, 'Emit QR ' + url.substring(0, 30))
            }
        }
    });
});
    
mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

socketServer.listen(SOCKET_PORT, () => {
    Logger.info(null, `Socket.io Server is running on http://127.0.0.1:${SOCKET_PORT}`);
});