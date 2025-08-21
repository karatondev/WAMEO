const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const rhea = require('rhea');
const mongoose = require('mongoose');

const Logger = require('./util/Logger');
const AuthToken = require('./models/AuthToken');

const app = express();
const PORT = 8001;

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'wameo_db'
})

db.connect((err) => {
  if (err) throw err;
  Logger.info(null, 'MySQL Connected...');
});

// Artemis connection
const connection = rhea.connect({
    host: 'localhost',
    port: 61611,
    username: 'admin',
    password: 'admin',
    reconnect: true
  });
  
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000', // your React app's origin
    credentials: true // enable set cookie
}));

// Middleware to log request details
app.use(async (req, res, next) => {
  console.log(`${req.method} request for '${req.url}'`);

  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(400).json({
    code: 40,
    message: 'Missing authorization token'
  });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({
    code: 41,
    message: 'Missing bearer token'
  });

  const tokenLogin = await AuthToken.findOne({token: token});
  if (!tokenLogin) return res.status(401).json({
    code: 41,
    message: `Invalid ${token} token`
  });

  next();
});

const queueMessage = connection.open_sender('queue.test');
connection.on('sendable', (context) => {
  // The sender is now ready to send messages
  Logger.info(null, 'Sender is ready.');
});

connection.on('connection_open', () => {
  Logger.info(null, 'Connected to broker');
});

connection.on('disconnected', () => {
  Logger.info(null, 'Disconnected from broker');
});

const queueMessageFormat = (sender, to, type, body) => {

  let formattedRecipient = to.replace(/\D/g, '');
  if (formattedRecipient.startsWith('0')) {
    formattedRecipient = '62' + formattedRecipient.substr(1);
  }

  let msg = {};
  if (type == "text") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        text: {
          body: body.text
        }
      }
    )};
  }

  else if (type == "image") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        image: {
          url: body.image,
          caption: body.caption
        }
      }
    )};
  }

  else if (type == "document") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        document: {
          url: body.document,
          caption: body.caption
        }
      }
    )};
  }

  else if (type == "location") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        location: {
          latitude: body.longitude,
          longitude: body.latitude,
          description: body.caption
        }
      }
    )};
  }

  return msg;
}


app.post('/api/send-message', async (req, res) => {
    const { sender, recipient_type, to, type, body } = req.body;
  
    Logger.info(null, `Incoming message request ${sender}, ${to}, ${body}`);
  
    // VALIDATE REQUEST
    
    if (queueMessage && queueMessage.sendable()) {
      if (recipient_type == "blast") {
        to.forEach(recipient => {
          const msg = queueMessageFormat(sender, recipient, type, body);
          if (Object.entries(msg).length !== 0 
                    && msg.constructor === Object) {
              queueMessage.send(msg);
              Logger.info(null, 'Message sent: ' + msg);
          }
        });
      }

      else if (recipient_type == "individual") {
        const msg = queueMessageFormat(sender, to, type, body);
        if (Object.entries(msg).length !== 0 
                  && msg.constructor === Object) {
            queueMessage.send(msg);
            Logger.info(null, 'Message sent: ' + msg);
        }
      }
      
    } else {
      Logger.error(null, 'Sender is not ready.');
    }
  
  res.status(200).json({ message: "Sending Message.." });
});

app.listen(PORT, () => {
    Logger.info(null, `API SERVICE started on port ${PORT}...`);
});

mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));
