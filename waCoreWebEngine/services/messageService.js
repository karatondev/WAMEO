const { CLIENTS, CLIENTS_AUTH_STATUS } = require('./clientHandler');
const { queueMessage } = require('../config/artemis');
const Logger = require('../util/Logger');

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

module.exports = queueMessage;