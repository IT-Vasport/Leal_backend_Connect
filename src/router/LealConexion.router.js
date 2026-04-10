import LealConexion from "../controller/LealConexion.js";
import express from "express";

const router = express.Router()
router.get("/L_getToken", LealConexion.L_getDataMeResponse)
router.get("/getSucursales", LealConexion.L_getSucursales)
router.get("/getTiposDocumento", LealConexion.L_getTiposDocumento)
router.get("/getUsuariosByDocument/:document", LealConexion.L_getUsuariosByDocument)
router.get("/getPremiosHomologadoPorUsuario/:uid", LealConexion.L_getPremiosHomologadoPorUsuario)
router.get("/premios-homologados/:uid", LealConexion.L_premiosHomologados)
router.post("/registrarCliente", LealConexion.L_registrarCliente)
router.post("/cargarFactura", LealConexion.L_cargarFactura)
router.post("/redimirPuntos", LealConexion.L_redimirPuntos)
router.get("/getCiudades", LealConexion.L_getCiudades)
router.get("/getListaErrores", LealConexion.L_getListaErrores)
router.get("/EjemploCargarFactura", LealConexion.EjemploCargarFactura)
router.get("/EjemploredimirPuntos", LealConexion.EjemploredimirPuntos)
router.get("/EjemploGetUsuario", LealConexion.EjemploGetUsuario)
router.get("/EjemploPremioHomologado", LealConexion.EjemploPremioHomologado)

//
router.post("/CargarDatosParaFactura", LealConexion.CargarDatosParaFactura)

export default router;