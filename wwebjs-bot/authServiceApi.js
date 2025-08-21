const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');

const Logger = require('./util/Logger');
const DateUtil = require('./util/DateUtil');
const AuthToken = require('./models/AuthToken');

const app = express();
const PORT = 8003;

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'wameo_db'
});

db.connect((err) => {
    if (err) throw err;
    Logger.info(null, 'MySQL Connected...');
});

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000', // your React app's origin
  credentials: true // enable set cookie
}));

// API to Register
app.post('/user/register', (req, res) => {

    const { name, email, username, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 8);

    const query = 'INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)';
    db.query(query, [name, email, username, hashedPassword], (err, results) => {
        if (err) throw err;
        res.status(201).send({
            code: 200,
            message: 'Register success'
        });
    });
    Logger.info(null, 'Success created user')
});

// Login Route
app.post('/user/login', (req, res) => {
    const { username, password } = req.body;

    const query = 'SELECT * FROM users WHERE username = ?';
    db.query(query, [username], (err, results) => {
        if (err) throw err;
        if (results.length === 0) {
            return res.status(400).send('User not found!');
        }

        const user = results[0];
        const passwordIsValid = bcrypt.compareSync(password, user.password);

        if (!passwordIsValid) {
            return res.status(401).send('Invalid password!');
        }

        const uuidToken = uuidv4();
        const expiryDate =  new Date(new Date().getTime() + 60 * 60 * 60 * 1000);
        AuthToken.create({
            name: user.name,
            token: uuidToken,
            createdDate: new Date().toISOString(),
            expiry: expiryDate
        });

        res.status(200).send({ 
            token: uuidToken,
            expires_after: DateUtil.formatDate(expiryDate)
        });
    });
});

// Forget Password
app.post('/auth/password/change', (req, res) => {

});

app.post('/auth/password/forget', (req, res) => {

});

app.listen(PORT, () => {
    Logger.info(null, `API SERVICE started on port ${PORT}...`);
});

mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));
