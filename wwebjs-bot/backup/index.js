const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
const Session = require('./models/Session');
const mongoose = require('mongoose');
const qrcode = require('qrcode');

const express = require('express');
const app = express();
const port = 9000;
const socket_port = 9001;

const server = require('http').createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
    },
    path: "/socket.io",
});

const clients = {};

// const sessionId = 5;


const initializeClient = (sessionId) => {

    console.log("define client ", sessionId)

    const sessionData = Session.findOne({ sessionId });
    // Create a new client instance
    clients[sessionId] = new Client({
        authStrategy: new LocalAuth({
            clientId: sessionId,
            dataPath: './whatsapp-sessions',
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

    console.log("cleint", clients);

}

io.on('connection', async socket => {
    console.log("SOCKET IS READY...");
    
    socket.once('sessionId', sessionId => {
        console.log('Received data from client:', sessionId);
        
        // You can now use 'data' to perform any server-side logic
        const client = clients[sessionId];

        // Start your client
        client.initialize();
        console.log('Initialize client!', sessionId);

        // When the client is ready, run this code (only once)
        client.once('ready', () => {
            console.log('Client is ready!');
            // Retrieve and log the phone number
            const phoneNumber = client.info.wid.user;
            console.log('Phone number:', phoneNumber);
        });

        // When the client is connected
        client.on('authenticated', async (sessionData) => {
            await Session.findOneAndUpdate(
                { sessionId },
                { sessionData },
                { upsert: true, new: true }
            );
        });

        // When the client received QR-Code
        client.on('qr', (qr) => {
            console.log(sessionId, 'QR RECEIVED', qr);
            // qrcode.generate(qr, {small: true});
            qrcode.toDataURL(qr, (err, url) => {
                socket.emit('qr', {sessionId, url});
            });
        });

        client.on('message_create', message => {
            console.log(message.body);
            if (message.body === '!ping') {
                // send back "pong" to the chat the message was sent in
                client.sendMessage(message.from, 'pong');
            }
        });
    

    });

    
});
    
mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

app.use(express.json());

// Connect to a new session
app.post('/connect', async (req, res) => {
    const { sessionId } = req.body;
    console.log(sessionId);

    initializeClient(sessionId);

    res.status(200).json({ message: 'Connecting...' });
});

// Start the server
app.listen(port, () => {
    console.log(`Server is listening at http://localhost:${port}`);
});

server.listen(socket_port, () => {
    console.log('Server is running on port ', socket_port);
});