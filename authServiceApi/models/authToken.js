const mongoose = require('mongoose');

const authToken = new mongoose.Schema(
    { 
        userid: String,
        name: String,
        token: String,
        created: String,
        expiry: Date,
        TTL: {
            type: Date,
            default: new Date(new Date().getTime() + 60 * 60 * 60 * 1000),
            // Index the field with a TTL of 60 seconds
            expires: '3d'
        }
    },
    { collection: 'AuthToken' });

module.exports = mongoose.model('AuthToken', authToken);