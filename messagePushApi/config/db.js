const mysql = require('mysql');
const Logger = require('../util/Logger');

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

CLIENT_DEVICES_HASHMAP = {};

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

module.exports = { db, connectToMySQL, loadClientDevices, CLIENT_DEVICES_HASHMAP} ;
