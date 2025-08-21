const express = require('express');
const Logger = require('../util/Logger');
const { gRPC_CORES, CLIENT_DEVICES_HASHMAP } = require('../config/database');
const router = express.Router();

router.post('/create-session', async (req, res) => {
  const { sessionId } = req.body;
  Logger.info(null, 'Incoming request from sessionId: ' + sessionId);

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];
  gRPC_CORES[grpcCore.core_id].createSession(
    { id: sessionId },
    (error, response) => {
      if (error) {
        Logger.error(null, 'gRPC error: ' + error);
        return res.status(500).json({ error: 'Failed to creating session' });
      }

      Logger.info(null, 'gRPC Successfully send create session!');
      res.status(200).json({ message: "Creating Session.." });
    }
  );

});

router.post('/api/get-contacts', async (req, res) => {
  const { sessionId } = req.body;

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];
  gRPC_CORES[grpcCore.core_id].getContactList(
    { id: sessionId },
    (error, contacts) => {
      if (error) {
        Logger.error(null, 'gRPC error: ' + error);
        return res.status(500).json({ error: 'Failed to get contacts' });
      }

      Logger.info(null, 'gRPC Successfully got list contacts!');
      res.status(200).json(contacts.contacts);
    }
  );
});

router.post('/api/get-groups', async (req, res) => {
  const { sessionId } = req.body;

  const grpcCore = CLIENT_DEVICES_HASHMAP[sessionId];
  gRPC_CORES[grpcCore.core_id].getGroupList(
    { id: sessionId },
    (error, groups) => {
      if (error) {
        Logger.error(null, 'gRPC error: ' + error);
        return res.status(500).json({ error: 'Failed to get groups' });
      }

      Logger.info(null, 'gRPC Successfully got list whatsapp groups!');
      res.status(200).json(groups.groups);
    }
  );
});

module.exports = router;
