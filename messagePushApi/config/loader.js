const { db } = require('./db');
const { connection } = require('./artemis');
const Logger = require('../util/Logger');

const queueMessage = {};
const CLIENT_DEVICES_HASHMAP = {};

const loadQueueCores = () => {
    const sql = `SELECT * FROM grpc_queue_routes WHERE active_status='active'`;
    db.query(sql, (err, results) => {
        if (err) throw err;

        results.forEach((res) => {
        Logger.info(null, `Open queue sender ${res.msg_queue}`);
        queueMessage[res.core_id] = connection.open_sender(res.msg_queue);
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

module.exports = {loadQueueCores, loadClientDevices, queueMessage, CLIENT_DEVICES_HASHMAP};