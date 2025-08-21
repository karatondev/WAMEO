const grpc = require("@grpc/grpc-js");
var protoLoader = require("@grpc/proto-loader");
const PROTO_PATH = "./protos/session.proto";

const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const mongoose = require('mongoose');

const Logger = require('./util/Logger');
const AuthToken = require('./models/AuthToken');

const app = express();
const PORT = 8000;
const gRPC_CORES = {};
const CLIENT_DEVICES_HASHMAP = {};

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'wameo_db'
});

db.connect((err) => {
  if (err) throw err;
  Logger.info(null, 'MySQL Connected...');
});

const SessionService = grpc.loadPackageDefinition(protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
})).SessionService;

(async () => {
  const sql = `SELECT * FROM grpc_queue_routes WHERE active_status='active'`;
  db.query(sql, (err, results) => {
    if (err) throw err;

    results.forEach((res) => {
      gRPC_CORES[res.core_id] = new SessionService(res.grpc_addr, grpc.credentials.createInsecure());
      Logger.info(null, `gRPC to ${res.grpc_addr} connected`);
    });

  });

  db.query(`SELECT * FROM client_devices`, (err, results) => {
    if (err) throw err;

    results.forEach((row) => {
      CLIENT_DEVICES_HASHMAP[row.client_id] = {
        core_id: row.core_id,
        device_name: row.device_name,
        phone_number: row.phone_number,
      };
    });
    Logger.info(null, `Client devices hashmap loaded.`);

  });

})()

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000', // your React app's origin
  credentials: true // enable set cookie
}));

// Middleware to log request details
app.use(async (req, res, next) => {
  console.log(`${req.method} request for '${req.url}'`);

  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(400).json({
    code: 40,
    message: 'Missing authorization token'
  });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({
    code: 41,
    message: 'Missing bearer token'
  });

  const tokenLogin = await AuthToken.findOne({token: token});
  if (!tokenLogin) return res.status(401).json({
    code: 41,
    message: `Invalid ${token} token`
  });

  req.userData = tokenLogin;

  next();
});

app.post('/create-session', async (req, res) => {
  const { sessionId } = req.body;

  Logger.info(null, 'Incoming request from sessionId: ' + sessionId);

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];
  // creating session via grpc
  gRPC_CORES[grpcCore.core_id].createSession(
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

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];
  
  gRPC_CORES[grpcCore.core_id].getContactList(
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

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];

  gRPC_CORES[grpcCore.core_id].getGroupList(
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

app.listen(PORT, () => {
  Logger.info(null, `API SERVICE started on port ${PORT}...`);
});

mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));
