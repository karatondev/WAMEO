const express = require('express');
const router = express.Router();
const Logger = require('../util/Logger');
const { queueMessage, CLIENT_DEVICES_HASHMAP } = require('../config/loader');
const queueMessageFormat = require('../util/queueMessageFormat');

router.post('/', async (req, res) => {
    const { sender, recipient_type, to, type, body } = req.body;
    Logger.info(null, `Incoming message request ${sender}, ${to}, ${body}`);

    const qMessage = queueMessage[CLIENT_DEVICES_HASHMAP[sender].core_id];

    if (qMessage && qMessage.sendable()) {
      if (recipient_type == "blast") {
        to.forEach(recipient => {
          const msg = queueMessageFormat(sender, recipient, type, body);
          if (Object.entries(msg).length !== 0 
                    && msg.constructor === Object) {
                      qMessage.send(msg);
              Logger.info(null, 'Message sent: ' + msg);
          }
        });
      }

      else if (recipient_type == "individual") {
        const msg = queueMessageFormat(sender, to, type, body);
        if (Object.entries(msg).length !== 0 
                  && msg.constructor === Object) {
              qMessage.send(msg);
            Logger.info(null, 'Message sent: ' + msg);
        }
      }
      
    } else {
      Logger.error(null, 'Sender is not ready.');
    }
  
  res.status(200).json({ message: "Sending Message.." });
});

module.exports = router;
