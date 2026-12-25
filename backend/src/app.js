import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler, requireJson } from './middlewares/errors.js';
import routes from './routes/index.js';

/** `webDir`: carpeta de la interfaz compilada, si este servidor también la entrega. */
export function createApp({ webDir } = {}) {
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        upgradeInsecureRequests: null, // se usa en el propio equipo, sin https
      },
    },
    strictTransportSecurity: false,
  }));
  app.use('/api', requireJson, express.json({ limit: '20mb' }), routes, notFoundHandler);
  if (webDir) app.use(express.static(webDir));
  app.use(errorHandler);
  return app;
}
