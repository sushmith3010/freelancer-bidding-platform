require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, credentials: true }
});

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/bids', require('./routes/bids'));
app.use('/api/milestones', require('./routes/milestones'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/portfolio', require('./routes/portfolio'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/payment', require('./routes/payment'));

// Socket.IO chat
const Message = require('./models/Message');
io.on('connection', (socket) => {
  socket.on('joinRoom', (roomId) => socket.join(roomId));
  socket.on('sendMessage', async (data) => {
    const msg = await Message.create({
      room: data.room,
      sender: data.senderId,
      text: data.text,
      fileUrl: data.fileUrl || null
    });
    const populated = await msg.populate('sender', 'name avatar');
    io.to(data.room).emit('receiveMessage', populated);
  });
});

async function startServer() {
  let mongoUri = process.env.MONGO_URI;

  // Use in-memory MongoDB if MONGO_URI points to localhost and real MongoDB not available
  if (!mongoUri || mongoUri.includes('localhost')) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      console.log('Using in-memory MongoDB:', mongoUri);
    } catch (e) {
      console.log('Falling back to MONGO_URI from .env');
    }
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');

  server.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 5000}`);
  });
}

startServer().catch(console.error);
