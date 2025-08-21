const rhea = require('rhea');
const Logger = require('../util/Logger');

const queueName = process.env.QUEUE_NAME;

const connection = rhea.connect({
  host: process.env.ARTEMIS_HOST,
  port: process.env.ARTEMIS_PORT,
  username: process.env.ARTEMIS_USER,
  password: process.env.ARTEMIS_PASSWORD,
  reconnect: true
});

const queueMessage = connection.open_receiver(queueName);

connection.on('connection_open', () => {
  Logger.info(null, 'Connected to broker');
});

connection.on('disconnected', () => {
  Logger.info(null, 'Disconnected from broker');
});

module.exports = { connection, queueMessage };
