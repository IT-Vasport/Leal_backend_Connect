import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import lealConexionRouter from './router/LealConexion.router.js'
import databaseRoutes from './router/databaseRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/leal', lealConexionRouter);

app.use('/db', databaseRoutes )

export default app;