import dynamicConnection from "../models/dynamicConnection.js";
import checkServer from "./ping.js";

export const getdbs = async (req, nombre) => {
    const sqlUniversal = "SELECT DISTINCT *	FROM [dbo].[vGVP$DataBaseServers]" //este obtiene todo sin importar que
    try {
        let sql;
        if (process.env.NODE_ENV == "development" || nombre == "GABRIEL.AGUIRRE") {
            sql = "[dbo].[spGETServerConectionR2] 'GRUPOVASPORT\\CARLOS.SAGASTIZADO'";
        }
        else {
            sql = "[dbo].[spGETServerConectionR2] 'GRUPOVASPORT\\" + nombre + "'";
        }
        //console.log(req.dbConnection)
        const params = []
        const sequelize = req.dbConnection;
        const listaSucursales = await sequelize.query(sqlUniversal, {
            replacements: params,
            type: sequelize.QueryTypes.SELECT
        })
        return listaSucursales.filter(u =>
            u.ServerName.startsWith("B") && u.ServerIPName.length > 0 && u.ServerDB.includes("POS")
        )
    } catch (error) {
        console.log(error);
        let sqlAlternativo;
        if (process.env.NODE_ENV == "development" || nombre == "GABRIEL.AGUIRRE") {

            sqlAlternativo = " SELECT DISTINCT A.* FROM [dbo].[vGVP$DataBaseServers] A INNER JOIN [dbo].[vGVP$StaffLocation] B ON (A.ServerName COLLATE DATABASE_DEFAULT = B.LocationCode) OR (A.ServerName ='_GVP') OR (A.ServerName ='_CVP-BC365') OR (A.ServerName ='_CVP-NAV18') WHERE UPPER(DomainUser) LIKE'%CARLOS.SAGASTIZADO%' ORDER BY 1"
        }
        else {
            sqlAlternativo = " SELECT DISTINCT A.* FROM [dbo].[vGVP$DataBaseServers] A INNER JOIN [dbo].[vGVP$StaffLocation] B ON (A.ServerName COLLATE DATABASE_DEFAULT = B.LocationCode) OR (A.ServerName ='_GVP') OR (A.ServerName ='_CVP-BC365') OR (A.ServerName ='_CVP-NAV18') WHERE UPPER(DomainUser) LIKE'%" + nombre + "%' ORDER BY 1";
            return [];
        }

    }
}

export const Conexiones2 = async (req, nombre, connectionName) => {
    //CONEXION CON EL GVP
    const masterConfig = {
        dialect: "mssql",
        host: "10.10.1.28",
        port: 1433,
        username: "AppConexion",
        password: "C0n3ct@rSq1",
        database: "GVPCFG",
        connectionName: "_GVP"
    };
    //CONEXION CON EL ALPHA
    /*const AlphaConfig = {
        dialect: "mssql",
        host: "10.10.1.28",
        port: 1433,
        username: "AppConexion",
        password: "C0n3ct@rSq1",
        database: "POSALFA",
        connectionName: "_GVPALPHA"
    }*/
    try {
        try {
            //SI NO EXISTE req.dbConnection lo obtenemos con el connectionName
            if (!req.dbConnection) {
                req.dbConnection = dynamicConnection.getConnection(connectionName);
            }

        } catch (error) {
            console.error("Error al obtener la conexión:", error);
            console.error("Iniciando Conexion con la Base de datos")
            throw new Error("Conexión no activa, intentando reconectar...");
        }
        //lo devolvemos si ya nos conectamos anteriormente
        return req.dbConnection;
    } catch (error) {
        //Caso contrario intentamos conectarnos
        try {
            
            if (process.env.NODE_ENV == "development") {
                console.log("Iniciando proceso de recuperación de conexión...");
            }
            try {
                //primero vemos si la conexion era con el alpha 
                /*
                req.dbConnection = await dynamicConnection.getConnection(AlphaConfig.connectionName);
                if(connectionName == "_GVPALPHA"){
                    return req.dbConnection;
                }*/
                //despues de ultimo dejamos con el gvp para asi poder obtener la conexiones con la bd de las sucursales
                req.dbConnection = await dynamicConnection.getConnection(masterConfig.connectionName);
                if (connectionName == "_GVP") {
                    return req.dbConnection;
                }
                
            } catch (error) {
                if (process.env.NODE_ENV == "development") {
                    console.log("Creando conexión maestra...");
                }
                /*
                //Primero Creamos conexion con el alpha 
                const alphaConfig = await dynamicConnection.createConnection(AlphaConfig);
                if (connectionName == "_GVPALPHA") {
                    return alphaConfig;
                }*/
                //De ultimo creamos conexion con el gvp
                const masterNConfig = await dynamicConnection.createConnection(masterConfig);//para crear la conexion con la 1.28
                console.log("Conection name: ", connectionName)
                if (connectionName == "_GVP") {
                    return masterNConfig;
                }
                
                req.dbConnection = masterNConfig;
            }
            //Por si no se logro conectar con el gvp
            if (!req.dbConnection) throw new Error("No se pudo establecer conexión con el servidor maestro.");
            //Obtenemos las todas las bases de datos con sus ip y nombre
            const result1 = await getdbs(req, nombre);
            if (!result1 || result1.length === 0) {
                throw new Error(`No se encontró información para el servidor asociado al nombre: ${nombre}`);
            }

            //aqui filtramos por datos en especifico 
            let dato_en_especifico;
            for (const rest of result1) {
                if (connectionName == rest.ServerName) {
                    if (process.env.NODE_ENV == "development") {
                        console.log("Coincidencia encontrada");
                    }
                    dato_en_especifico = rest;
                    break;
                }
            }
            //comprobamos que se haya seleccionado en caso que no se devuelve error
            if (!dato_en_especifico) {
                throw new Error(`El servidor '${connectionName}' no se encuentra en la lista de servidores devuelta por la consulta maestra.`);
            }
            //verificamos si tiene conectionstringv2 ya que algunas ip no la poseen
            if (!dato_en_especifico.ConectionStringV2) {
                throw new Error(`Configuración incompleta: Falta ConectionStringV2 para ${connectionName}`);
            }
            //sacamos lo datos del connectionString y la bd para conectarnos 
            const connectionString = dato_en_especifico.ConectionStringV2;
            const dbMatch = connectionString.match(/Database=([^;]+)/i);
            if (!dbMatch || !dbMatch[1]) {
                throw new Error(`Formato de cadena de conexión inválido para ${connectionName}. No se pudo extraer la base de datos.`);
            }
            const extractedDatabase = dbMatch[1].trim();
            if (!dato_en_especifico.ServerIPName) {
                throw new Error(`Configuración incompleta: Falta ServerIPName para ${connectionName}`);
            }
            //preparamos los datos
            const targetConfig = {
                dialect: "mssql",
                host: dato_en_especifico.ServerIPName,
                port: 1433,
                username: "AppConexion",
                password: "C0n3ct@rSq1",
                database: extractedDatabase,
                connectionName: dato_en_especifico.ServerName
            };
            //verificamos si responde
            const isAlive = await checkServer(targetConfig.host);
            if (isAlive) {
                //nos conectamos
                const targetSequelize = await dynamicConnection.createConnection(targetConfig);

                req.dbConnection = targetSequelize;
                if (process.env.NODE_ENV == "development") {
                    console.log("conexion con la bd " + connectionName + " establecida")
                    //console.log(req.dbConnection)
                }
                //devolvemos la conexion
                return req.dbConnection;
            } else {
                throw new Error("El servidor de base de datos no responde al ping (Offline)");
            }

        } catch (innerError) {
            throw new Error(innerError.message);

        }
    }

}
