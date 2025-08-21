const bcrypt = require('bcryptjs');
const db = require('../config/db');
const Logger = require('../util/Logger');

exports.register = (req, res) => {
    const { name, email, username, password } = req.body;

    db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], (err, rows) => {
        if (rows.length > 0) {
            return res.status(400).send({ 
                message: 'User already exists' 
            });
        }
        
        const query = 'INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)';
        const hashedPassword = bcrypt.hashSync(password, 8);
        db.query(query, [name, email, username, hashedPassword], (err, results) => {
            if (err) {
                Logger.error(null, 'Error create user ' + err);
                res.status(400).send({
                    message: 'Error when create user'
                })
            }
            Logger.info(null, 'Success created user');
            res.status(201).send({
                code: 200,
                message: 'Register success'
            });
        });

    });

};