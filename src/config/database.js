import { Sequelize } from 'sequelize';
import 'dotenv/config';

const sequelize = new Sequelize(
    process.env.DB_NAME || 'tu_base_de_datos',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS || 'password',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false, // Ponlo en console.log si quieres ver las queries SQL
        
        // --- CONFIGURACIÓN CRÍTICA PARA RESILIENCIA ---
        pool: {
            max: 5,           // Máximo de conexiones simultáneas
            min: 0,           // Mínimo de conexiones
            acquire: 5000,    // Tiempo máximo (ms) intentando conectar antes de lanzar error
            idle: 10000       // Tiempo antes de liberar una conexión inactiva
        },
        dialectOptions: {
            connectTimeout: 5000 // Tiempo máximo para establecer la conexión inicial
        }
    }
);

export default sequelize;