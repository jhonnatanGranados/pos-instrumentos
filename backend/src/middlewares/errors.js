import { ValidationError } from '../lib/helpers.js';

/**
 * Los cambios solo se aceptan en JSON. Un formulario de otra página web no
 * puede enviar ese tipo sin permiso, así que no puede modificar la tienda.
 */
export function requireJson(req, res, next) {
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && !req.is('application/json'))
    return res.status(415).json({ errors: { general: 'Envía los datos en formato JSON.' } });
  next();
}

export const notFoundHandler = (req, res) => res.status(404).json({ errors: { general: 'La ruta no existe.' } });

/** Express reconoce este manejador por sus cuatro parámetros. */
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ValidationError) return res.status(error.status).json({ errors: error.errors });
  if (error.name === 'SequelizeUniqueConstraintError')
    return res.status(409).json({ errors: { general: 'Ese dato se acaba de registrar en otra caja. Revisa e intenta de nuevo.' } });
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ errors: { general: 'La petición no es válida.' } });
  console.error(error);
  res.status(500).json({ errors: { general: 'El servidor tuvo un problema. Intenta de nuevo.' } });
}
