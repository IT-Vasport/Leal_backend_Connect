//const dynamicConnection = require('../models/dynamicConnection');
import dynamicConnection from '../models/dynamicConnection.js';

class DatabaseController {
  // Conectar a una nueva base de datos
  async connect(req, res) {
    try {
      const connectionConfig = req.body;
      const connectionName = connectionConfig.connectionName || 
        `${connectionConfig.dialect}_${connectionConfig.host}`;

      const sequelize = await dynamicConnection.createConnection({
        ...connectionConfig,
        connectionName
      });

      res.status(200).json({
        success: true,
        message: 'Conexión establecida',
        connectionName,
        config: {
          host: connectionConfig.host,
          database: connectionConfig.database,
          dialect: connectionConfig.dialect
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al conectar',
        message: error.message
      });
    }
  }

  // Ejecutar consulta en una conexión específica
  async query(req, res) {
    try {
      const { sql, params = [] } = req.body;
      const sequelize = req.dbConnection;

      // Para consultas SELECT
      if (sql.trim().toLowerCase().startsWith('select')) {
        const [results] = await sequelize.query(sql, {
          replacements: params,
          type: sequelize.QueryTypes.SELECT
        });
        
        res.json({
          success: true,
          data: results,
          rowCount: Array.isArray(results) ? results.length : 1
        });
      } else {
        // Para INSERT, UPDATE, DELETE
        const [results, metadata] = await sequelize.query(sql, {
          replacements: params
        });
        
        res.json({
          success: true,
          message: 'Consulta ejecutada',
          affectedRows: metadata ? metadata.affectedRows : undefined,
          results
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error en la consulta',
        message: error.message
      });
    }
  }

async query2(req, res) {
  try {
    const { sql, params = [] } = req.body;
    const sequelize = req.dbConnection;
    const isSelect = sql.trim().toLowerCase().startsWith('select');

    const results = await sequelize.query(sql, {
      replacements: params,
      // Si es SELECT, Sequelize devuelve el array directo. Si no, devuelve [results, metadata]
      type: isSelect ? sequelize.QueryTypes.SELECT : undefined 
    });

    if (isSelect) {
      // Nos aseguramos de que siempre sea un Array (por si acaso)
      const dataList = Array.isArray(results) ? results : [results];

      return res.json({
        success: true,
        data: dataList,
        rowCount: dataList.length
      });
    }

    // Para INSERT/UPDATE/DELETE
    res.json({
      success: true,
      message: 'Operación exitosa',
      affectedRows: results[1]?.affectedRows || 0,
      data: results[0] 
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error en la base de datos',
      error: error.message
    });
  }
}

  // Listar tablas de la base de datos
  async listTables(req, res) {
    try {
      const sequelize = req.dbConnection;
      const dialect = sequelize.getDialect();
      
      let query;
      switch (dialect) {
        case 'mysql':
          query = "SHOW TABLES";
          break;
        case 'postgres':
          query = `
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
          `;
          break;
        case 'mssql':
          query = "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES";
          break;
        default:
          throw new Error(`Dialecto no soportado: ${dialect}`);
      }

      const [tables] = await sequelize.query(query);
      res.json({
        success: true,
        dialect,
        tables: tables.map(t => Object.values(t)[0])
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al listar tablas',
        message: error.message
      });
    }
  }

  // Obtener estructura de una tabla
  async describeTable(req, res) {
    try {
      const { table } = req.params;
      const sequelize = req.dbConnection;
      
      const [columns] = await sequelize.query(
        `DESCRIBE ${sequelize.escape(table)}`
      );
      
      res.json({
        success: true,
        table,
        columns
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al describir tabla',
        message: error.message
      });
    }
  }

  // Listar conexiones activas
  async listConnections(req, res) {
    try {
      const connections = dynamicConnection.listConnections();
      res.json({
        success: true,
        connections
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al listar conexiones',
        message: error.message
      });
    }
  }

  // Desconectar de una base de datos
  async disconnect(req, res) {
    try {
      const { connectionName } = req.params;
      await dynamicConnection.closeConnection(connectionName);
      
      res.json({
        success: true,
        message: `Conexión ${connectionName} cerrada`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al desconectar',
        message: error.message
      });
    }
  }
}

//odule.exports = new DatabaseController();m
export default new DatabaseController();
