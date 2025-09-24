import express from 'express';
import cors from 'cors';
import projectRoutes from './routes/project.routes.js';
import pieceRoutes from './routes/piece.routes.js';
import dataRoutes from './routes/data.routes.js';
import machineRoutes from './routes/machine.routes.js';
import processRoutes from './routes/pocess.routes.js'
import searchRoutes from './routes/search.routes.js';
import authRoutes from './routes/auth.routes.js';
import { globalErrorHandler } from './utils/asyncHandler.js';
import { notFoundResponse } from './utils/apiResponse.js';

const app = express();

// Middlewares de base
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'], // Origines autorisées
  credentials: true // Important pour les cookies d'authentification
}));
app.use(express.json({ limit: '25mb' })); // Limite augmentée pour les fichiers 3mf

// Route de base
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '3D Print POC API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      projects: '/api/projects',
      pieces: '/api/pieces',
      data: '/api/data',
      machine: '/api/machines',
      process: '/api/process',
      search: '/api/search'
    }
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/pieces', pieceRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/machines', machineRoutes);
app.use('/api/process', processRoutes)
app.use('/api/search', searchRoutes);

// Gestion des routes non trouvées
app.use('/*', (req, res) => {
  return notFoundResponse(res, `Route '${req.originalUrl}' non trouvée`);
});

// Gestionnaire d'erreur global
app.use(globalErrorHandler);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log('🚀 Server running on port', PORT);
  console.log('✅ Backend optimized and production ready');
});
