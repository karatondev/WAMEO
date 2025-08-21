const WWebQR = require('../models/WwebQR');
const Logger = require('../util/Logger');

module.exports = function(io) {
    io.on('connection', async socket => {
        Logger.info(null, "SOCKET IS READY...");
        socket.emit('message', 'Connecting to Whatsapp server ......');

        WWebQR.watch().on('change', (change) => {
            if (change.operationType === 'insert') {
                const fDocument = change.fullDocument;
                const sessionId = fDocument.sessionId;
                if (fDocument.isAuthenticated && fDocument.authStatus === 1) {
                    const msg = 'Your device is ready to use';
                    socket.emit('message', {sessionId, msg});
                    Logger.info(sessionId, 'Device session is ready');
                }
                else if (fDocument.isAuthenticated && fDocument.authStatus === 2) {
                    const msg = 'Successfully authenticated';
                    socket.emit('message', {sessionId, msg});
                    Logger.info(sessionId, 'AUTHENTICATED');
                }
                else if (!fDocument.isAuthenticated) {
                    const url = fDocument.qrUrl;
                    const msg = 'Scan the QR CODE';
                    socket.emit('message', {sessionId, msg});
                    socket.emit('qr', {sessionId, url});
                    Logger.info(sessionId, 'Emit QR ' + url.substring(0, 30));
                }
            }
        });
    });
}
