const grpc = require("@grpc/grpc-js");
const PROTO_PATH = "./protos/session.proto";
var protoLoader = require("@grpc/proto-loader");

const { Client, LocalAuth, MessageMedia, Location } = require('whatsapp-web.js');
const Session = require('./models/Session');
const WWebQR = require('./models/WwebQR');
const mongoose = require('mongoose');
const qrcode = require('qrcode');

const rhea = require('rhea');
const Logger = require('./util/Logger');

const LIMIT_QR_ATTEMPS_DURATION = 180000; //milisecond (3minutes)
const gRPC_ADDRESS = "127.0.0.1:50052";
const queueName = "queue.test2";

const CLIENTS = {};
const CLIENTS_TIMEOUT_QR = {};
const CLIENTS_INITIALIZE = {};
const CLIENTS_AUTH_STATUS = {};

// Artemis connection
const connection = rhea.connect({
    host: 'localhost',
    port: 61611,
    username: 'admin',
    password: 'admin',
    reconnect: true
});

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
            logger.error('Error destroying client: ' + error);
        });
    }, LIMIT_QR_ATTEMPS_DURATION);

}

const sessionProto = grpc.loadPackageDefinition(protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
}));
    
const grpcServer = new grpc.Server();

grpcServer.addService(sessionProto.SessionService.service, {
    createSession: (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming request session from: ' + sessionId);
        if (!CLIENTS[sessionId]) {
            initializeClient(sessionId);
            wWebClient(sessionId);
        }
        callback(null, {});
    },

    getContactList: async (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming get contact list: ' + sessionId);

        let listContacts = [];
        if (CLIENTS[sessionId] 
                && CLIENTS_AUTH_STATUS[sessionId] == 1) {

            const client = CLIENTS[sessionId];
            await client.getContacts().then(resp => {
                Logger.info(null, 'Get contacts: ' + resp.length);
                const contacts = resp.filter(ctx => !ctx.isGroup 
                    && ctx.id.server == 'c.us' 
                    && ctx.isMyContact)
    
                contacts.forEach(contact => {
                    listContacts.push({
                        name: contact.name,
                        phonenumber: contact.number,
                        serialized: contact.id._serialized
                    })
                });
            }).catch(err => {
                Logger.error(null, 'Error getting contacts: ' + err);
            });
            
        }
        callback(null, {contacts : listContacts});
    },

    getGroupList: async (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming get whatsapp groups list: ' + sessionId);

        let whatsappGroups = [];
        if (CLIENTS[sessionId]
                && CLIENTS_AUTH_STATUS[sessionId] == 1) {

            const client = CLIENTS[sessionId];
            await client.getContacts().then(resp => {
                Logger.info(null, 'Get whatsapp groups: ' + resp.length);
                const groups = resp.filter(ctx => ctx.isGroup)

            groups.forEach(contact => {
                whatsappGroups.push({
                    name: contact.name,
                    groupid: contact.id.user,
                    serialized: contact.id._serialized
                })
            });
                
            }).catch(err => {
                Logger.error(null, 'Error getting whatsapp groups: ' + err);
            });
            
        }
        callback(null, {groups : whatsappGroups});
    },


});

const queueMessage = connection.open_receiver(queueName);
//Consume message sent
queueMessage.on('message', async (context) => {
    const queueMessage = context.message;
    Logger.info(null, 'Received a message: ' + queueMessage);
    const message = JSON.parse(queueMessage.body);

    const client = CLIENTS[message.sessionId];

    if (client !== undefined) {
        if (CLIENTS_AUTH_STATUS[message.sessionId] == 1) {
            let recipient = message.to;
            if (!recipient.endsWith('@c.us')) {
                recipient += '@c.us';
            }
        
            if (message.type == "text") {
                client.sendMessage(recipient, message.text.body).then(resp => {
                    Logger.info(null, 'Message sent: ' + resp.id);
                }).catch(err => {
                    Logger.error(null, 'Error sending message: ' + err);
                });
        
            } else if (message.type == "image") {
                const media = await MessageMedia.fromUrl(message.image.url);
                client.sendMessage(recipient, media, {
                    caption: message.image.caption
                }).then(resp => {
                    Logger.info(null, 'Message sent: ' + resp);
                }).catch(err => {
                    Logger.error(null, 'Error sending message: ' + err);
                });
                
            } else if (message.type == "location") {
                const location = new Location(message.location.latitude,
                     message.location.longitude,
                     message.location.description);
                client.sendMessage(recipient, location).then(resp => {
                    Logger.info(null, 'Message sent: ' + resp);
                }).catch(err => {
                    Logger.error(null, 'Error sending message: ' + err);
                });
        
            } else if (message.type == "document") {
                const media = await MessageMedia.fromUrl(message.document.url);
                client.sendMessage(recipient, media, {
                    caption: message.document.caption
                }).then(resp => {
                    Logger.info(null, 'Message sent: ' + resp);
                }).catch(err => {
                    Logger.error(null, 'Error sending message: ' + err);
                });
            }
        } else {
            Logger.info(null, `Session [${message.sessionId}] not authenticated yet!`);
        }
    } else {
        Logger.info(null, `Session [${message.sessionId}] not found!`);
    }

    // Acknowledge the message
    context.delivery.accept();
});

connection.on('connection_open', () => {
    Logger.info(null, 'Connected to broker');
});

connection.on('disconnected', () => {
    Logger.info(null, 'Disconnected from broker');
});

grpcServer.bindAsync(
    gRPC_ADDRESS,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
       Logger.info(null, 'gRPC Server running at ' + gRPC_ADDRESS);
    }
);

mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

//Auto loader whatsapp session when app restarted
(async () => {
    Logger.info(null, 'Auto loader session running!');
    
})();