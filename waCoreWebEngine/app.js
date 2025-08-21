const dotenv = require('dotenv');
const mongoose = require('./config/mongodb');
const grpcServer = require('./services/grpcServer');
const queueMessage = require('./services/messageService');
const Logger = require('./util/Logger');

Logger.info(null, `App started...`);

//Auto loader whatsapp session when app restarted
(async () => {
    Logger.info(null, 'Auto loader session running!');
    
})();
