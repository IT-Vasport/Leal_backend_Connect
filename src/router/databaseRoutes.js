/**const express = require('express');
const router = express.Router();
const databaseController = require('../controllers/databaseController');
const { withConnection } = require('../middleware/dbConnection');*/
import express from 'express';
import databaseController from '../controller/databaseController.js';
//import { withConnection} from '../middleware/dbConnection.js';
//import { allowAll } from '../middleware/auth.js';


const router = express.Router();




// Conectar a una base de datos
router.post('/connect', databaseController.connect);

// Listar conexiones activas
//router.get('/connections',allowAll, databaseController.listConnections);

// Desconectar
router.delete('/disconnect/:connectionName', databaseController.disconnect);

// Todas las rutas debajo requieren un parámetro connectionName
//router.use('/:connectionName', withConnection());

// Consultas SQL
router.post('/:connectionName/query', databaseController.query);

router.post('/:connectionName/query2', databaseController.query2);


// Listar tablas
router.get('/:connectionName/tables', databaseController.listTables);

// Describir tabla específica
router.get('/:connectionName/tables/:table', databaseController.describeTable);

export default router;