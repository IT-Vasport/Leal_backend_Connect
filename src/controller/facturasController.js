import api from "../api.js";
import { QueryTypes } from "sequelize";
import LealConexion from "./LealConexion.js";
import { Conexiones2 } from "../utilities/conectionInteligent.js";

class FacturasController {
  L_cargarFactura = async (req, res) => {
    try {
      const { criterio, totalAcum, puntosAcum, nota, transaccion } = req.body;
      const token = LealConexion.cache.get(LealConexion.TokenKey);
      const campoFaltante = [];

      if (!token) {
        await LealConexion.getToken();
      }

      if (!criterio || !totalAcum || !transaccion) {
        if (!criterio) {
          campoFaltante.push("criterio");
        }
        if (!totalAcum) {
          campoFaltante.push("totalAcum");
        }
        if (!puntosAcum) {
          campoFaltante.push("puntosAcum");
        }
        if (!transaccion) {
          campoFaltante.push("transaccion");
        }

        return res.status(500).json({
          message: "Error parametro faltante",
          parametros_Faltante: campoFaltante,
        });
      }

      const data = await LealConexion.cargarFactura(
        criterio,
        totalAcum,
        puntosAcum,
        nota,
        transaccion,
      );
      if (!data) {
        return res.status(500).json({
          message: "Error al cargar la factura",
        });
      }

      if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
        console.log("data: " + data);
        return res.status(200).json({
          code: data.code,
          message: data.message,
        });
      }

      return res.status(200).json({
        message: "Factura cargada con exito",
        data: data,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        message: "Error al cargar la factura",
        error: error,
      });
    }
  };

  L_redimirPuntos = async (req, res) => {
    try {
      const { factura, id_premio, valor, uid } = req.body;
      const token = LealConexion.cache.get(LealConexion.TokenKey);
      const camposFaltante = [];

      if (!token) {
        await LealConexion.getToken();
      }

      if (!factura || !id_premio || !valor || !uid) {
        if (!factura) {
          camposFaltante.push("factura");
        }
        if (!id_premio) {
          camposFaltante.push("id_premio");
        }
        if (!valor) {
          camposFaltante.push("valor");
        }
        if (!uid) {
          camposFaltante.push("uid");
        }

        return res.status(500).json({
          message: "Error parametro faltante",
          parametros_Faltante: camposFaltante,
        });
      }

      const data = await LealConexion.redimirPuntos(
        factura,
        id_premio,
        valor,
        uid,
      );
      if (!data) {
        return res.status(500).json({
          message: "Error al redimir los puntos",
        });
      }

      if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
        console.log("data: " + data);
        return res.status(200).json({
          code: data.code,
          message: data.message,
        });
      }

      return res.status(200).json({
        message: "Puntos redimidos con exito",
        data: data,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        message: "Error al redimir los puntos",
        error: error,
      });
    }
  };

  anularTransaccion = async (body) => {
    try {
      let token = LealConexion.cache.get(LealConexion.TokenKey);
      if (!token) {
        await LealConexion.getToken();
        token = LealConexion.cache.get(LealConexion.TokenKey);
      }

      const response = await api.post(
        "/usu_balance_puntos/eliminar_transaccion",
        body,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      return response.data;
    } catch (error) {
      console.log(error);
      return error;
    }
  };

  L_anularTransaccion = async (req, res) => {
    try {
      const {
        id_comercio,
        id_sucursal,
        id_externo,
        cedula,
        uid,
        no_factura,
        id_transaccion,
        valor,
        nota,
      } = req.body;

      const camposFaltante = [];

      if (!id_comercio) {
        camposFaltante.push("id_comercio");
      }
      if (!cedula && !uid) {
        camposFaltante.push("cedula|uid");
      }
      if (!no_factura && !id_transaccion) {
        camposFaltante.push("no_factura|id_transaccion");
      }

      if (camposFaltante.length > 0) {
        return res.status(500).json({
          message: "Error parametro faltante",
          parametros_Faltante: camposFaltante,
        });
      }

      // Si no viene id_sucursal, intentamos obtenerlo desde /me.
      let sucursalFinal = id_sucursal;
      if (!sucursalFinal) {
        const dataMe = await LealConexion.getDataMe();
        if (dataMe?.user?.id_sucursal) {
          sucursalFinal = parseInt(dataMe.user.id_sucursal);
        }
      }

      const body = {
        id_comercio,
        ...(sucursalFinal ? { id_sucursal: sucursalFinal } : {}),
        ...(cedula ? { cedula } : {}),
        ...(uid ? { uid } : {}),
        ...(no_factura ? { no_factura } : {}),
        ...(id_transaccion ? { id_transaccion } : {}),
        ...(valor != null ? { valor } : {}),
        ...(nota ? { nota } : {}),
      };

      const data = await this.anularTransaccion(body);

      if (!data) {
        return res.status(500).json({
          message: "Error al anular la transaccion",
        });
      }

      if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
        return res.status(200).json({
          code: data.code,
          message: data.message,
          data,
        });
      }

      return res.status(200).json({
        message: "Transaccion anulada con exito",
        data,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        message: "Error al anular la transaccion",
        error,
      });
    }
  };

  /**
   * URL: /armarFactura
   * [Transaction No_] = '190226' AND [Store No_] = 'B001' AND [POS Terminal No_] = 'POS001'
   */
  CargarDatosParaFactura = async (req, res) => {
    try {
      const { Transaction_No_, Store_No_, POS_Terminal_No_, usuario } =
        req.body;
      if (!Transaction_No_ || !Store_No_ || !POS_Terminal_No_) {
        let Lista = [];
        if (!Transaction_No_) Lista.push("Transaction_No_");
        if (!Store_No_) Lista.push("Store_No_");
        if (!POS_Terminal_No_) Lista.push("POS_Terminal_No_");

        return res.status(500).json({
          message: "Error parametro faltante",
          parametros_Faltante: Lista,
        });
      }

      const ConexionBDSala = await Conexiones2(
        req,
        usuario != null ? usuario.toUpperCase() : "GABRIEL.AGUIRRE",
        Store_No_,
      );
      if (!ConexionBDSala) {
        return res.status(500).json({
          message: "Error al conectarse con la sala contate al soporte",
        });
      }

      const sql_Transation =
        "SELECT 	th.[Store No_], th.[POS Terminal No_], th.[Transaction No_], th.[Gross Amount] as subTotal, tt.Description,	th.[Staff ID] as codVendedor FROM	dbo.[FB$LSC Transaction Header$5ecfc871-5d82-43f1-9c54-59685e82318d] as th INNER JOIN dbo.[FB$LSC Trans_ Payment Entry$5ecfc871-5d82-43f1-9c54-59685e82318d] as p ON 	th.[Transaction No_] = p.[Transaction No_]	AND th.[Store No_] = p.[Store No_]	AND th.[POS Terminal No_] = p.[POS Terminal No_] inner JOIN dbo.[FB$LSC Tender Type$5ecfc871-5d82-43f1-9c54-59685e82318d] tt ON	p.[Tender Type] = tt.Code	and p.[Store No_] = tt.[Store No_] WHERE	th.[Transaction No_] = ? AND th.[Store No_] = ?	AND th.[POS Terminal No_] = ? GROUP BY	th.[Store No_],	th.[POS Terminal No_],	th.[Transaction No_],	th.[Gross Amount],	tt.Description,	th.[Staff ID];";
      const TransactionInformatio = await ConexionBDSala.query(sql_Transation, {
        type: QueryTypes.SELECT,
        replacements: [Transaction_No_, Store_No_, POS_Terminal_No_],
        logging: console.log,
      });

      const sql_Items =
        "SELECT se.[Item No_], i.Description ,se.Price, ABS(se.Quantity) as cantidad , ABS(se.[Net Price]) as precioNeto, ABS(se.[Total Rounded Amt_]) as subTotal FROM dbo.[FB$LSC Trans_ Sales Entry$5ecfc871-5d82-43f1-9c54-59685e82318d] as se INNER JOIN dbo.[FB$Item$437dbf0e-84ff-417a-965d-ed2bb9650972] as i ON se.[Item No_] = i.No_ WHERE se.[Transaction No_] = ? AND se.[Store No_] = ? AND se.[POS Terminal No_] = ?; ";
      const itemsInformation = await ConexionBDSala.query(sql_Items, {
        type: QueryTypes.SELECT,
        replacements: [Transaction_No_, Store_No_, POS_Terminal_No_],
        logging: console.log,
      });

      await itemsInformation.forEach((element) => {
        element.impuestoUnidad = element.Price - element.precioNeto;
        element.tipoImpuesto = `iva ${Math.round((element.impuestoUnidad / element.precioNeto) * 100)}%`;
        return element;
      });

      return res.status(200).json({
        message: "informacion Obenida con exito",
        data: {
          datosFactura: TransactionInformatio,
          itemsInformation,
        },
      });
    } catch (err) {
      console.log(err);
      return res.status(500).json({
        message: "Error al obtener la informacion",
        error: err,
      });
    }
  };
}

export default new FacturasController();
