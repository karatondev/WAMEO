// backend/routes/session.js
const express = require('express');
const Session = require('../models/Session');
const { Client, LocalAuth } = require('whatsapp-web.js');
const router = express.Router();
const clients = {};

// Helper function to initialize a client
const initializeClient = async (sessionId) => {
    const sessionData = await Session.findOne({ sessionId });

    console.log('INITIALIZE CLIENT', sessionId);

    const client = new Client({
        authStrategy: new LocalAuth({
            clientId: sessionId,
            session: sessionData ? sessionData.sessionData : undefined
        }),
        puppeteer: {
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        },
        webVersionCache: {
            type: "remote",
            remotePath:
              "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html",
        },
    });

    client.on('qr', (qr) => {
        console.log('QR RECEIVED', qr);
        req.app.get('io').emit('qr', { sessionId, qr });
    });

    client.on('ready', () => {
        console.log(`${sessionId} is ready!`);
    });

    client.on('authenticated', async (sessionData) => {
        await Session.findOneAndUpdate(
            { sessionId },
            { sessionData },
            { upsert: true, new: true }
        );
    });

    client.on('disconnected', async (reason) => {
        console.log(`${sessionId} disconnected! Reason: ${reason}`);
        await Session.deleteOne({ sessionId }).exec();
        delete clients[sessionId];
    });

    clients[sessionId] = client;
    client.initialize();
};

// Connect to a new session
router.post('/connect', async (req, res) => {
    const { sessionId } = req.body;

    if (clients[sessionId]) {
        return res.status(400).json({ message: 'Session already exists' });
    }

    await initializeClient(sessionId);

    res.status(200).json({ message: 'Connecting...' });
});

// Switch active session
router.post('/switch', async (req, res) => {
    const { sessionId } = req.body;

    if (!clients[sessionId]) {
        return res.status(404).json({ message: 'Session not found' });
    }

    await Session.updateMany({}, { isActive: false });
    await Session.updateOne({ sessionId }, { isActive: true });

    res.status(200).json({ message: 'Switched session' });
});

// Send message from the active session
router.post('/send-message', async (req, res) => {
    const { message, to } = req.body;
    const activeSession = await Session.findOne({ isActive: true });

    if (!activeSession || !clients[activeSession.sessionId]) {
        return res.status(400).json({ message: 'No active session found' });
    }

    const client = clients[activeSession.sessionId];

    client.sendMessage(to, message)
        .then(response => {
            res.status(200).json({ message: 'Message sent', response });
        })
        .catch(error => {
            res.status(500).json({ message: 'Error sending message', error });
        });
});

module.exports = router;
