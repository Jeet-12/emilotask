const app = require('./app');
const http = require('http');
const { initSocket } = require('./services/socketService');

const PORT = process.env.PORT || 7000;

const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});