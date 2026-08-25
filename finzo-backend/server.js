require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');

const app = express();

app.use(express.json());

const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin }));

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'finzo-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);

// Manejo genérico de errores no capturados, para nunca devolver una página en blanco
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Finzo backend corriendo en el puerto ${PORT}`);
});
