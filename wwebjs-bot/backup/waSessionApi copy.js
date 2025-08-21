const grpc = require("@grpc/grpc-js");
var protoLoader = require("@grpc/proto-loader");
const PROTO_PATH = "./protos/session.proto";

const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const rhea = require('rhea');

const Logger = require('./util/Logger');

const app = express();
const PORT = 8000;

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'wameo_db'
})
db.connect((err) => {
  if (err) {
    throw err;
  }
  Logger.info(null, 'MySQL Connected...');
});

// Artemis connection
const connection = rhea.connect({
  host: 'localhost',
  port: 61611,
  username: 'admin',
  password: 'admin',
  reconnect: true
});

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000', // your React app's origin
  credentials: true // enable set cookie
}));

const SessionService = grpc.loadPackageDefinition(protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  })).SessionService;

const grpcServers = ["127.0.0.1:50051", "127.0.0.1:50052"];
const clients = {};
grpcServers.forEach(server => {
  clients[server] = new SessionService(server, grpc.credentials.createInsecure())
});

const client = new SessionService("127.0.0.1:50051", grpc.credentials.createInsecure());

// API to fetch data
app.get('/api/devices', (req, res) => {
  const sql = 'SELECT * FROM client_devices';
  db.query(sql, (err, result) => {
    if (err) {
      throw err;
    }
    res.json(result);
  });
});

const queueMessage = connection.open_sender('queue.test');
connection.on('sendable', (context) => {
  // The sender is now ready to send messages
  Logger.info(null, 'Sender is ready.');
});

connection.on('connection_open', () => {
  Logger.info(null, 'Connected to broker');
});

connection.on('disconnected', () => {
  Logger.info(null, 'Disconnected from broker');
});

app.post('/create-session', async (req, res) => {
  const { sessionId } = req.body;

  const grpcLink = "127.0.0.1:50051";

  Logger.info(null, 'Incoming request from sessionId: ' + sessionId);
  // creating session via grpc
  clients[grpcLink].createSession(
    {
      id: sessionId,
    },
    (error, news) => {
      if (error) throw error;
      Logger.info(null, 'gRPC Successfully send create session!');
    }
  );

  res.status(200).json({ message: "Creating Session.." });
});

app.post('/api/get-contacts', async (req, res) => {
  const { sessionId } = req.body;

  client.getContactList(
    {
      id: sessionId,
    },
    (error, contacts) => {
      if (error) {
        Logger.error(null, 'gRPC error: ' + error);
        return res.status(500).json({ error: 'Failed to get contacts' });
      }

      Logger.info(null, 'gRPC Successfully got list contacts!');

      // Send the contacts as a JSON response
      res.status(200).json(contacts.contacts);
    }
  );

});

app.post('/api/get-groups', async (req, res) => {
  const { sessionId } = req.body;

  client.getGroupList(
    {
      id: sessionId,
    },
    (error, groups) => {
      if (error) {
        Logger.error(null, 'gRPC error: ' + error);
        return res.status(500).json({ error: 'Failed to get groups' });
      }

      Logger.info(null, 'gRPC Successfully got list whatsapp groups!');

      // Send the contacts as a JSON response
      res.status(200).json(groups.groups);
    }
  );
  
});

app.post('/api/send-message', async (req, res) => {
  const { sender, recipient, message } = req.body;

  Logger.info(null, `Incoming message request ${sender}, ${recipient}, ${message}`);

  // VALIDATE REQUEST
  if (recipient == "" || message == "") {
      return res.status(200).json(response.status('12'));
  }

  let formattedRecipient = recipient.replace(/\D/g, '');
  if (formattedRecipient.startsWith('0')) {
    formattedRecipient = '62' + formattedRecipient.substr(1);
  }

  if (queueMessage && queueMessage.sendable()) {
    // const msg = {
    //   body: JSON.stringify({
    //     sessionId: sender,
    //     to: recipient,
    //     type: 'text',
    //     text: {
    //       body: message
    //     }
    //   }
    // )};
    const msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: 'image',
        image: {
          url: 'https://p16-capcut-sign-va.ibyteimg.com/tos-alisg-v-643f9f/245fee7e8f1c426480e085a142e0449a~tplv-nhvfeczskr-1:250:0.webp?lk3s=44acef4b&x-expires=1743912032&x-signature=ZLVX68fa8wzB1qzp9v8pCAidiH0%3D',
          caption: message
        }
      }
    )};
    // const msg = {
    //   body: JSON.stringify({
    //     sessionId: sender,
    //     to: formattedRecipient,
    //     type: 'document',
    //     document: {
    //       url: 'https://web.kominfo.go.id/sites/default/files/users/12/Form%20CV.doc',
    //       caption: message
    //     }
    //   }
    // )};
    // const msg = {
    //   body: JSON.stringify({
    //     sessionId: sender,
    //     to: formattedRecipient,
    //     type: 'location',
    //     location: {
    //       latitude: '37.7749',
    //       longitude: '-122.4194',
    //       description: message
    //     }
    //   }
    // )};
    queueMessage.send(msg);
    Logger.info(null, 'Message sent: ' + msg);
  } else {
    Logger.error(null, 'Sender is not ready.');
  }

  res.status(200).json({ message: "Sending Message.." });
});

app.listen(PORT, () => {
  Logger.info(null, `API SERVICE started on port ${PORT}...`);
});