//const dynamicConnection = require('../models/dynamicConnection');
import dynamicConnection from '../models/dynamicConnection.js';

// Middleware para inyectar conexión en las rutas
export const withConnection = (connectionParam = 'connectionName') => {
  return (req, res, next) => {
    const connectionName = req.params[connectionParam] || req.body.connectionName;
    
    try {
      req.dbConnection = dynamicConnection.getConnection(connectionName);
      next();
    } catch (error) {
      res.status(404).json({
        error: 'Conexión no encontrada',
        message: error.message
      });
    }
  };
};

// Middleware sencillo en Express
const verifyApp = (req, res, next) => {
    const appToken = req.headers['x-app-signature'];
    if (appToken === process.env.MI_APP_SECRET_KEY) {
        next();
    } else {
        res.status(403).json({ error: "Acceso no autorizado desde esta aplicación" });
    }
};
