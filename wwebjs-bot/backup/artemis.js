const rhea = require('rhea');

const container = rhea.create_container();

// Define the connection options
const connectionOptions = {
    host: 'localhost',
    port: 61611,
    reconnect: true
};

const queueName = 'queue.test';

// Handle the 'connection_open' event
container.on('connection_open', (context) => {
    console.log('Connected to the broker.');

    // Create sender
    context.connection.open_sender(queueName);

    // Create a receiver for the queue
    context.connection.open_receiver('queue.test');
});

// Define the sender handler
container.on('sendable', (context) => {
    const sender = context.sender;
    const message = {
        body: 'Hello, Artemis!'
    };
    sender.send(message);
    console.log('Message sent:', message.body);
});


// Handle the 'message' event
container.on('message', (context) => {
    const message = context.message;
    console.log('Received a message:', message.body);

    // Acknowledge the message
    context.delivery.accept();
});

// Define error handler
container.on('connection_error', (context) => {
    console.error('Connection error:', context.connection.error);
});


// Handle the 'connection_close' event
container.on('connection_close', (context) => {
    console.log('Artemis connection closed.');
});

// Handle the 'disconnected' event
container.on('disconnected', (context) => {
    console.log('Disconnected from the broker.');
});

// Connect to the broker
container.connect(connectionOptions);
