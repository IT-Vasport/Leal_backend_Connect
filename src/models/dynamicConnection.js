//const { Sequelize } = require('sequelize');
import { Sequelize } from 'sequelize';


class DynamicConnection {
  constructor() {
    this.connections = new Map();
  }

  // Función para determinar el dialecto
  async getDialectModule(dialect) {
    switch (dialect) {
      case 'mysql':
        return (await import('mysql2')).default;
        //return require('mysql2');
      case 'postgres':
        return (await import('pg')).default;
        //return require('pg');
      case 'mssql':
        return (await import('tedious')).default;
        //return require('tedious');
      case 'sqlite':
        return (await import('sqlite3')).default;
        //return require('sqlite3');
      default:
        throw new Error(`Dialecto no soportado: ${dialect}`);
    }
  }

  // Crear conexión dinámica
  async createConnection(connectionConfig) {
    const { 
      dialect, 
      host, 
      port, 
      username, 
      password, 
      database,
      dialectOptions,
      connectionName = 'default'
    } = connectionConfig;

    try {
      const sequelize = new Sequelize(database, username, password, {
        host,
        port,
        dialect,
        dialectModule: await this.getDialectModule(dialect),
        ...(dialectOptions && { dialectOptions }),
        logging: false,
        pool: {
          max: 5,
          min: 0,
          acquire: 30000,
          idle: 10000
        },
        retry: {
          max: 3
        }
      });

      // Testear conexión
      await sequelize.authenticate();
      console.log(`Conexión establecida: ${connectionName}`);

      // Almacenar conexión
      this.connections.set(connectionName, {
        sequelize,
        config: connectionConfig
      });

      return sequelize;
    } catch (error) {
      console.error(`Error al conectar a ${connectionName}:`, error.message);
      throw error;
    }
  }

  // Obtener conexión existente
  getConnection(connectionName) {
    const connection = this.connections.get(connectionName);
    if (!connection) {
      throw new Error(`Conexión "${connectionName}" no encontrada`);
    }
    return connection.sequelize;
  }

  // Cerrar conexión
  async closeConnection(connectionName) {
    const connection = this.connections.get(connectionName);
    if (connection) {
      await connection.sequelize.close();
      this.connections.delete(connectionName);
      console.log(`Conexión cerrada: ${connectionName}`);
    }
  }

  // Listar conexiones activas
  listConnections() {
    return Array.from(this.connections.entries()).map(([name, conn]) => ({
      name,
      config: {
        dialect: conn.config.dialect,
        host: conn.config.host,
        port: conn.config.port,
        database: conn.config.database,
        username: conn.config.username,
        password: "********",
        connectionName: conn.config.connectionName
      },
      status: 'connected'
    }));
  }
}

//module.exports = new DynamicConnection();
export default new DynamicConnection();