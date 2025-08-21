const { initializeClient, wWebClient, CLIENTS, CLIENTS_AUTH_STATUS } = require('./clientHandler');
const { grpcServer, sessionProto } = require('../config/grpc');
const Logger = require('../util/Logger');

grpcServer.addService(sessionProto.SessionService.service,{
    createSession: (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming request session from: ' + sessionId);
        if (!CLIENTS[sessionId]) {
            initializeClient(sessionId);
            wWebClient(sessionId);
        }
        callback(null, {});
    },

    getContactList: async (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming get contact list: ' + sessionId);

        let listContacts = [];
        if (CLIENTS[sessionId] 
                && CLIENTS_AUTH_STATUS[sessionId] == 1) {

            const client = CLIENTS[sessionId];
            await client.getContacts().then(resp => {
                Logger.info(null, 'Get contacts: ' + resp.length);
                const contacts = resp.filter(ctx => !ctx.isGroup 
                    && ctx.id.server == 'c.us' 
                    && ctx.isMyContact)
    
                contacts.forEach(contact => {
                    listContacts.push({
                        name: contact.name,
                        phonenumber: contact.number,
                        serialized: contact.id._serialized
                    })
                });
            }).catch(err => {
                Logger.error(null, 'Error getting contacts: ' + err);
            });
            
        }
        callback(null, {contacts : listContacts});
    },

    getGroupList: async (_, callback) => {
        const sessionId = _.request.id;
        Logger.info(null, 'gRPC Incoming get whatsapp groups list: ' + sessionId);

        let whatsappGroups = [];
        if (CLIENTS[sessionId]
                && CLIENTS_AUTH_STATUS[sessionId] == 1) {

            const client = CLIENTS[sessionId];
            await client.getContacts().then(resp => {
                Logger.info(null, 'Get whatsapp groups: ' + resp.length);
                const groups = resp.filter(ctx => ctx.isGroup)

            groups.forEach(contact => {
                whatsappGroups.push({
                    name: contact.name,
                    groupid: contact.id.user,
                    serialized: contact.id._serialized
                })
            });
                
            }).catch(err => {
                Logger.error(null, 'Error getting whatsapp groups: ' + err);
            });
            
        }
        callback(null, {groups : whatsappGroups});
    },

});

module.exports = grpcServer;
