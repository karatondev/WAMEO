const mysql = require('mysql');
const grpc = require("@grpc/grpc-js");
var protoLoader = require("@grpc/proto-loader");
const Logger = require('../util/Logger');
const mongoose = require('mongoose');
const PROTO_PATH = process.env.GRPC_PROTOS_PATH;
const gRPC_CORES = {};
const CLIENT_DEVICES_HASHMAP = {};

mongoose.connect(process.env.MONGODB_URI)
  .then(() => Logger.info(null, 'MongoDB connected'))
  .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

const db = mysql.createConnection({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE
});

const connectToMySQL = () => {
  return new Promise((resolve, reject) => {
    db.connect((err) => {
      if (err) return reject(err);
      Logger.info(null, 'MySQL Connected...');
      resolve();
    });
  });
};

const SessionService = grpc.loadPackageDefinition(protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
})).SessionService;

const loadGRPCCores = () => {
  const sql = `SELECT * FROM grpc_queue_routes WHERE active_status='active'`;
  db.query(sql, (err, results) => {
    if (err) throw err;

    results.forEach((res) => {
      gRPC_CORES[res.core_id] = new SessionService(res.grpc_addr, grpc.credentials.createInsecure());
      Logger.info(null, `gRPC to ${res.grpc_addr} connected`);
    });
  });
};

const loadClientDevices = () => {
  const sql = `SELECT * FROM client_devices`;
  db.query(sql, (err, results) => {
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
};

module.exports = {
  connectToMySQL,
  loadGRPCCores,
  loadClientDevices,
  gRPC_CORES,
  CLIENT_DEVICES_HASHMAP
};
