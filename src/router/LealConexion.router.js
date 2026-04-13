import LealConexion from "../controller/LealConexion.js";
import authController from "../controller/authController.js";
import ejemplosController from "../controller/ejemplosController.js";
import facturasController from "../controller/facturasController.js";
import ubicacionController from "../controller/ubicacionController.js";
import express from "express";

const router = express.Router()
router.get("/L_getToken", authController.L_getDataMeResponse)
router.get("/getSucursales", ubicacionController.L_getSucursales)
router.get("/getTiposDocumento", LealConexion.L_getTiposDocumento)
router.get("/getUsuariosByDocument/:document", LealConexion.L_getUsuariosByDocument)
router.get("/getPremiosHomologadoPorUsuario/:uid", LealConexion.L_getPremiosHomologadoPorUsuario)
router.get("/premios-homologados/:uid", LealConexion.L_premiosHomologados)
router.post("/registrarCliente", LealConexion.L_registrarCliente)
router.post("/cargarFactura", facturasController.L_cargarFactura)
router.post("/redimirPuntos", facturasController.L_redimirPuntos)
router.post("/anularTransaccion", facturasController.L_anularTransaccion)
router.get("/getCiudades", ubicacionController.L_getCiudades)
router.get("/getListaErrores", LealConexion.L_getListaErrores)
router.get("/EjemploCargarFactura", ejemplosController.EjemploCargarFactura)
router.get("/EjemploredimirPuntos", ejemplosController.EjemploredimirPuntos)
router.get("/EjemploGetUsuario", ejemplosController.EjemploGetUsuario)
router.get("/EjemploPremioHomologado", ejemplosController.EjemploPremioHomologado)

//
router.post("/CargarDatosParaFactura", facturasController.CargarDatosParaFactura)

export default router;

