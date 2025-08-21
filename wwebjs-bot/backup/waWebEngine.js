require('events').EventEmitter.defaultMaxListeners = 100;
// require('events').EventEmitter.prototype._maxListeners = 100;

const grpc = require("@grpc/grpc-js");
const PROTO_PATH = "./protos/session.proto";
var protoLoader = require("@grpc/proto-loader");

const { Client, LocalAuth } = require('whatsapp-web.js');
const Session = require('./models/Session');
const mongoose = require('mongoose');
const qrcode = require('qrcode');

const rhea = require('rhea');

const express = require('express');
const app = express();

const CLIENTS = {};
// const LIMIT_QR_ATTEMPS_DURATION = 180000; //milisecond (3menit)
const LIMIT_QR_ATTEMPS_DURATION = 120000; //milisecond (3menit)
const CLIENTS_TIMEOUT_QR = {};
const SOCKET_PORT = 9001;
const gRPC_ADDRESS = "127.0.0.1:50051";
const connectionOptions = {
    host: 'localhost',
    port: 61611,
    reconnect: true
};

const CLIENTS_INITIALIZE = {};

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

const initializeClient = (sessionId) => {

    console.log("define client ", sessionId)

    const sessionData = Session.findOne({ sessionId });
    // Create a new client instance
    CLIENTS[sessionId] = new Client({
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
            ]
        },
        webVersionCache: {
            type: "remote",
            remotePath:
            "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html",
        },
    });

    CLIENTS_INITIALIZE[sessionId] = false;

    console.log("cleint", CLIENTS[sessionId]);
}

// Example MongoDB model
const Person = mongoose.model('Person', new mongoose.Schema({ name: String }));

io.on('connection', async socket => {
    console.log("SOCKET IS READY...");
    
    // socket.once('sessionId', sessionId => {
    //     console.log('Received data from client:', sessionId);
        
    //     // You can now use 'data' to perform any server-side logic
    //     const client = CLIENTS[sessionId];

    //     if (!CLIENTS_INITIALIZE[sessionId]) {
    //         client.initialize();
    //         console.log('Initialize client!', sessionId);
    //         CLIENTS_INITIALIZE[sessionId] = true;
    //     }
        
    //     console.log('Started client!', sessionId);

    //     // When the client is ready, run this code (only once)
    //     client.once('ready', () => {
    //         console.log('Client is ready!');
    //         // Retrieve and log the phone number
    //         const phoneNumber = client.info.wid.user;
    //         console.log('Phone number:', phoneNumber);

    //         if (CLIENTS_TIMEOUT_QR[sessionId] !== undefined) {
    //             clearTimeout(CLIENTS_TIMEOUT_QR[sessionId]);
    //             delete CLIENTS_TIMEOUT_QR[sessionId];
    //             console.log("deleted timeout qr");
    //         }
    //     });

    //     // When the client is connected
    //     client.on('authenticated', async (sessionData) => {
    //         await Session.findOneAndUpdate(
    //             { sessionId },
    //             { sessionData },
    //             { upsert: true, new: true }
    //         );
    //     });

    //     // When the client received QR-Code
    //     client.on('qr', (qr) => {
    //         console.log(sessionId, 'QR RECEIVED', qr);
    //         qrcode.toDataURL(qr, (err, url) => {
    //             socket.emit('qr', {sessionId, url});
    //         });

    //     });

    //     client.on('message_create', message => {
    //         console.log(message.body);
    //         if (message.body === 'ping') {
    //             client.sendMessage(message.from, 'pong');
    //         }
    //     });

    //     client.on('disconnected', (reason) => {
    //         console.log(sessionId, 'Client was logged out', reason);
    //     });

    //     CLIENTS[sessionId] = client;

    //     CLIENTS_TIMEOUT_QR[sessionId] = setTimeout(() => {
    //         client.destroy().then(() => {
    //             delete CLIENTS[sessionId];
    //             console.log('Client destroyed successfully', sessionId);
    //         }).catch(error => {
    //             console.error('Error destroying client:', error);
    //         });
    //     }, LIMIT_QR_ATTEMPS_DURATION);
        

    // });

    // Example: Emit data when database changes
    Person.watch().
    on('change', data => console.log(data));

    await Person.create({ name: 'Axl Rose' });
  
});
    
mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
        .then(() => console.log('MongoDB connected'))
        .catch(err => console.error('MongoDB connection error:', err));

var packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});
const sessionProto = grpc.loadPackageDefinition(packageDefinition);
    
const grpcServer = new grpc.Server();

grpcServer.addService(sessionProto.SessionService.service, {
    createSession: (_, callback) => {
        const sessionId = _.request.id;
        console.log("incoming sessionId", sessionId);
        if (!CLIENTS[sessionId]) {
            initializeClient(sessionId);
        }
        callback(null, {});
    },
});

socketServer.listen(SOCKET_PORT, () => {
    console.log(`Socket.io Server is running on http://127.0.0.1:${SOCKET_PORT}`);
});

grpcServer.bindAsync(
    gRPC_ADDRESS,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
        console.log("gRPC Server running at", gRPC_ADDRESS);
        grpcServer.start();
    }
);

const container = rhea.create_container();
// Handle the 'connection_open' event
container.on('connection_open', (context) => {
    console.log('Connected to the broker.');
    
    // Create a receiver for the queue
    context.connection.open_receiver('queue.test');
});

// Handle the 'message' event
container.on('message', (context) => {
    const message = context.message;
    console.log('Received a message:', message);

    const client = CLIENTS[message.application_properties.sender];
    //send message
    client.sendMessage(message.application_properties.recipient+'@c.us', message.body).then(response => {
        console.log({message: 'Message sent', response });
    })
    .catch(error => {
        console.log({ message: 'Error sending message', error });
    });

    // Acknowledge the message
    context.delivery.accept();
});

// Connect to the broker
container.connect(connectionOptions);
