const rhea = require('rhea');
const Logger = require('../util/Logger');

const connection = rhea.connect({
  host: process.env.ARTEMIS_HOST,
  port: process.env.ARTEMIS_PORT,
  username: process.env.ARTEMIS_USER,
  password: process.env.ARTEMIS_PASSWORD,
  reconnect: true
});

connection.on('sendable', (context) => {
  Logger.info(null, 'Sender is ready.');
});

connection.on('connection_open', () => {
  Logger.info(null, 'Connected to broker');
});

connection.on('disconnected', () => {
  Logger.info(null, 'Disconnected from broker');
});

module.exports = { connection };
