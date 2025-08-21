const mongoose = require('mongoose');

const waQrSchema = new mongoose.Schema(
    { 
        sessionId: String,
        qrUrl: String,
        isAuthenticated: Boolean,
        authStatus: Number,
        TTL: {
            type: Date,
            default: Date.now,
            // Index the field with a TTL of 60 seconds
            expires: 120
        }
    },
    { collection: 'whatsappQr' });

module.exports = mongoose.model('whatsappQr', waQrSchema);