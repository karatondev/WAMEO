require('dotenv').config();
const { Client, LocalAuth, MessageMedia, Location } = require('whatsapp-web.js');
const Session = require('../models/Session');
const WWebQR = require('../models/WwebQR');
const Logger = require('../util/Logger');
const qrcode = require('qrcode');

const CLIENTS = {};
const CLIENTS_TIMEOUT_QR = {};
const CLIENTS_INITIALIZE = {};
const CLIENTS_AUTH_STATUS = {};
const LIMIT_QR_ATTEMPS_DURATION = parseInt(process.env.LIMIT_QR_ATTEMPTS_DURATION);

const initializeClient = (sessionId) => {

    Logger.info(null, 'create client session for sessionId: ' + sessionId)
    const sessionData = Session.findOne({ sessionId });
    // Create a new client instance
    CLIENTS[sessionId] = new Client({
        restartOnAuthFail: true,
        authStrategy: new LocalAuth({
            clientId: sessionId,
            dataPath: './whatsapp-sessions',
            session: sessionData ? sessionData.sessionData : undefined
        }),
        puppeteer: {
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-extensions',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--single-process', // <- this one doesn't works in Windows
                '--disable-gpu'
            ],
        },
        webVersionCache: {
            type: "remote",
            remotePath: "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1012401183-alpha.html",
        },
    });

    CLIENTS_INITIALIZE[sessionId] = false;
    CLIENTS_AUTH_STATUS[sessionId] = 0;
}

const wWebClient = async (sessionId) => {

    Logger.info(null, 'Received data from client: ' + sessionId);
        
    // You can now use 'data' to perform any server-side logic
    const client = CLIENTS[sessionId];

    if (!CLIENTS_INITIALIZE[sessionId]) {
        client.initialize();
        Logger.info(null, 'Success initialize client: ' + sessionId);
        CLIENTS_INITIALIZE[sessionId] = true;
    }
    
    Logger.info(null, 'Started client action: ' + sessionId);

    // When the client is ready, run this code (only once)
    client.once('ready', async () => {
        CLIENTS_AUTH_STATUS[sessionId] = 1;
        // Retrieve and log the phone number
        const phoneNumber = client.info.wid.user;
        Logger.info(null, 'Client is ready! Phone number:' + phoneNumber);

        await WWebQR.create({ sessionId: sessionId, isAuthenticated: true, authStatus: 1 });

        if (CLIENTS_TIMEOUT_QR[sessionId] !== undefined) {
            clearTimeout(CLIENTS_TIMEOUT_QR[sessionId]);
            delete CLIENTS_TIMEOUT_QR[sessionId];
            Logger.info(null, 'Deleted session timeout request qr');
        }
    });

    // When the client is connected
    client.on('authenticated', async (sessionData) => {
        CLIENTS_AUTH_STATUS[sessionId] = 1;
        await Session.findOneAndUpdate(
            { sessionId },
            { sessionData },
            { upsert: true, new: true }
        );
        await WWebQR.create({ sessionId: sessionId, isAuthenticated: true, authStatus: 2 });
        Logger.info(null, 'AUTHENTICATED');
    });

    // When the client received QR-Code
    client.on('qr', (qr) => {
        CLIENTS_AUTH_STATUS[sessionId] = 2;
        Logger.info(null, 'QR RECEIVED ' + qr);
        qrcode.toDataURL(qr, (err, url) => {
            WWebQR.create({ sessionId: sessionId, qrUrl: url, isAuthenticated: false, authStatus: 2 });
        });

    });

    client.on('message_create', message => {
        Logger.info(null, `Message incoming client: [${sessionId}] - ${message.from} | ${message.body}`);
        if (message.body === 'ping') {
            client.sendMessage(message.from, 'pong');
        }
    });

    client.on('auth_failure', function (session) {
        CLIENTS_AUTH_STATUS[sessionId] = 2;
    });
    
    client.on('disconnected', (reason) => {
        CLIENTS_AUTH_STATUS[sessionId] = 3;
        Logger.info(null, 'Client was logged out: ' + reason);
    });

    client.on('message_ack', (message, ack) => {
        const param = {
            id: message.id.id,
            ack: ack,
            message: message.id,
        }
        console.log(param);
    });

    CLIENTS[sessionId] = client;

    CLIENTS_TIMEOUT_QR[sessionId] = setTimeout(() => {
        client.destroy().then(() => {
            delete CLIENTS[sessionId];
            Logger.info(null, 'Client destroyed successfully!');
        }).catch(error => {
            Logger.error('Error destroying client: ' + error);
        });
    }, LIMIT_QR_ATTEMPS_DURATION);

}

module.exports = { initializeClient, wWebClient, CLIENTS, CLIENTS_AUTH_STATUS };
