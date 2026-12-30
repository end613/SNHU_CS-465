const mongoose = require('mongoose');
const readline = require('readline');
const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;

mongoose.connection.on('connected', () => {
  console.log(`Mongoose connected to ${dbURI}`);
});
mongoose.connection.on('error', err => {
  console.error('Mongoose connection error:', err.message);
});
mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Support the same termination signal on Windows and macOS/Linux.
if (process.platform === 'win32') {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  rl.on('SIGINT', () => process.emit('SIGINT'));
  mongoose.connection.once('close', () => rl.close());
}

// Wait for the connection to close before terminating or restarting Node.
const gracefulShutdown = async (message, done) => {
  try {
    await mongoose.connection.close();
    console.log(`Mongoose disconnected through ${message}`);
    done();
  } catch (err) {
    console.error('MongoDB shutdown failed:', err.message);
    process.exit(1);
  }
};

process.once('SIGUSR2', () => {
  gracefulShutdown('nodemon restart', () => process.kill(process.pid, 'SIGUSR2'));
});
process.on('SIGINT', () => {
  gracefulShutdown('app termination', () => process.exit(0));
});
process.on('SIGTERM', () => {
  gracefulShutdown('app shutdown', () => process.exit(0));
});

require('./travlr');
require('./user');

mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 }).catch(err => {
  console.error('Initial MongoDB connection failed:', err.message);
});

module.exports = mongoose;
