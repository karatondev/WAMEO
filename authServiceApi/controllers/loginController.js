const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const AuthToken = require('../models/authToken');
const DateUtil = require('../util/DateUtil');
const db = require('../config/db');
const Logger = require('../util/Logger');

exports.login = (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM users WHERE username = ?';

    db.query(query, [username], (err, results) => {
        if (err) {
            Logger.error(null, 'Login error ' + err);
            return res.status(400).send({
                code: 40,
                message: 'Error when login'
            });
        } 

        if (results.length === 0) {
            return res.status(400).send({
                code: 40,
                message: 'User not found!'
            });
        }

        const user = results[0];
        const passwordIsValid = bcrypt.compareSync(password, user.password);

        if (!passwordIsValid) {
            return res.status(401).send({
                code: 41,
                message: 'Invalid password!'
            });
        }

        const uuidToken = uuidv4();
        const expiryDate = new Date(new Date().getTime() + 60 * 60 * 60 * 1000);
        AuthToken.create({
            userid: user.id_user,
            name: user.name,
            token: uuidToken,
            created: new Date().toISOString(),
            expiry: expiryDate
        });

        Logger.info(null, `Token created ${uuidToken} for userId ${user.id_user}`);
        res.status(200).send({ 
            token: uuidToken,
            expires_after: DateUtil.formatDate(expiryDate)
        });
    });
};