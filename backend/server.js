require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

// Importa as rotas
const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

// Configura o Socket.IO para notificações em tempo real
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middlewares
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Disponibiliza o io para as rotas via req.app.get('io')
app.set('io', io);

// Rotas da API
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Serve o painel admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// Em produção, serve o frontend buildado
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
  app.use(express.static(frontendDist));

  // Qualquer rota que não seja da API → frontend (SPA)
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
}

// Socket.IO - conexão
io.on('connection', (socket) => {
  console.log('🟢 Cliente conectado ao Socket.IO:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔴 Cliente desconectado:', socket.id);
  });
});

// Porta
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log('');
  console.log('🍕══════════════════════════════════');
  console.log('   Pizza Sol da Justiça');
  console.log('══════════════════════════════════');
  console.log(`   🌐 API:    http://localhost:${PORT}`);
  console.log(`   📋 Admin:  http://localhost:${PORT}/admin`);
  console.log(`   💰 MP Webhook: http://localhost:${PORT}/api/payment/webhook`);
  console.log('══════════════════════════════════');
  console.log('');
});
