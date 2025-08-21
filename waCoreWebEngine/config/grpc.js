require('dotenv').config();
const grpc = require("@grpc/grpc-js");
const PROTO_PATH = __dirname + '/../protos/session.proto';
var protoLoader = require("@grpc/proto-loader");
const Logger = require('../util/Logger');

const gRPC_ADDRESS = process.env.GRPC_ADDRESS;

const sessionProto = grpc.loadPackageDefinition(protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
}));

const grpcServer = new grpc.Server();

grpcServer.bindAsync(
    gRPC_ADDRESS,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
       Logger.info(null, 'gRPC Server running at ' + gRPC_ADDRESS);
    }
);

module.exports = { grpcServer, sessionProto };
