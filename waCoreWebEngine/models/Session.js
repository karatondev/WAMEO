// backend/models/Session.js
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    sessionId: String,
    sessionData: Object,
    isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Session', sessionSchema);
