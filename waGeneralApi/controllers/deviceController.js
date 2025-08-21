const db = require('../config/db');
const Logger = require('../util/Logger');

const listDevice = (req, res) => {
    Logger.info(null, 'Request list devices');

    const sql = `SELECT id_device, user_id, core_id, client_id, device_name, phone_number 
                  FROM client_devices 
                  WHERE user_id='${req.userData.userid}'`;
    db.query(sql, (err, result) => {
      if (err) {
        Logger.error(null, 'List device error ' + err);
        return res.status(400).send({
            message: 'Error when retrive device'
        });
    } 
      res.status(200).json(result);
    });
};

const createDevice = (req, res) => {
  const { core_id, device_name, phone_number } = req.body;
  Logger.info(null, 'Request add device');

  const query = `INSERT INTO client_devices (user_id, core_id, client_id, device_name, phone_number, created_at, updated_at) 
                  VALUES (?, ?, ?, ?, ?, NOW(), NOW())`;
  db.query(query, [req.userData.userid, core_id, 'yy1', device_name, phone_number], (error, results) => {
    if (error) {
      Logger.error(null, 'Error create device ' + error);
      return res.status(500).send({ 
        message: 'Error creating the device' 
      });
    }
    res.status(201).send({ 
      message: 'Device created successfully' 
    });
  });
};

const deleteDevice = (req, res) => {
  const { id } = req.params;
  Logger.info(null, 'Request remove device');

  const query = `DELETE FROM client_devices 
                  WHERE id_device = ? 
                  AND user_id='${req.userData.userid}'`;

  db.query(query, [id], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).send({ 
        message: 'Error deleting the device'
      });
    }
    if (results.affectedRows === 0) {
      return res.status(404).send({ 
        message: 'Device not found' 
      });
    }
    res.status(200).send({
      message: 'Device deleted successfully'
    });
  });
};

module.exports = { listDevice, createDevice, deleteDevice };