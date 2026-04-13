import api from "../api.js";
import authController from "./authController.js";
/**
 * login -> me -> buscarUsuario -> cargarFactura -> premios homologados -> redimirPuntos
 */
class LealConexion {
    constructor() {
        this.auth = authController;
        this.cache = this.auth.cache;
        this.TokenKey = this.auth.TokenKey;
        this.listaOutpotFall = []
    }

    getToken = async () => {
        return this.auth.getToken();
    }
    getDataMe = async () => {
        return this.auth.getDataMe();
    }
    getTiposDocumento = async () => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const response = await api.get('/cnf_tipo_documento/sv', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");

            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");

            } else {
                console.log("codigo: " + data.code)
                console.log("Fuente error: ", data)
                this.listaOutpotFall.push(data)
                throw new Error("Error desconocido");
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }
    getUsuarioDocumento = async (document, soloCedula, agregar) => {
        try {
            if (!document && !soloCedula) {
                throw new Error("Error parametro faltante");
            }
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const DataOfMe = await this.getDataMe()
            if (!DataOfMe) {
                console.log("no se pudo extablecer conexion con leal")
                return
            }

            const response = await api.get('/usu_usuarios/buscar_usuario/' + DataOfMe.user.id_comercio + '/' + document + '?soloCedula=' + soloCedula + "&agregar=" + agregar, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data.data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");

            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");

            } else {
                console.log("codigo: " + data.code)
                console.log(data.message != null ? data.message : "Error desconocido: " + data)
                this.listaOutpotFall.push(data)
                return data;
            }

        } catch (error) {
            console.log(error);
            return error;
        }
    }
    registrarCliente = async (bodyCliente) => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const DataOfMe = await this.getDataMe();
            if (!DataOfMe || !DataOfMe.user) {
                console.log("no se pudo extablecer conexion con leal");
                return;
            }

            const body = {
                ...bodyCliente,
                id_comercio: DataOfMe.user.id_comercio,
                id_sucursal: parseInt(DataOfMe.user.id_sucursal) || 0,
                uid_cms: DataOfMe.user.uid_cms || "",
                id_externo: bodyCliente.id_externo || "xxxx"
            };

            const response = await api.post('/usu_usuarios/registrar', body, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code)
                console.log(data.message != null ? data.message : "Error desconocido: " + data)
                this.listaOutpotFall.push(data)
                return data;
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }
    /**
     * 
     * @param {El dui del Cliente} criterio 
     * @param {los puntos para que se haga los calculos} totalAcum 
     * @param {los puntos ya calculado} puntosAcum 
     * @param {algun comentario que se quiera dejar en la factura} nota 
     * @param {la fatura con los items} transaccion 
     * @returns 
     */
    cargarFactura = async (criterio, totalAcum, puntosAcum, nota, transaccion) => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const DataOfMe = await this.getDataMe()
            if (!DataOfMe) {
                console.log("no se pudo extablecer conexion con leal")
                return
            }
            const url = "/usu_historial_puntos/cargar_factura/" + DataOfMe.user.id_comercio
            /**
             * Si se decteta que no se agregaron puntos Acumulados entonces se enviara para que se calcules los puntos por leal
             * En caso que si dectetes lo puntos entonces se enviara
             *  los puntos los calculara leal 
             */
            /*
            if(!puntosAcum){
                const body = {
                    id_externo: "0",
                    criterio,
                    totalAcum,
                    nota,
                    transaccion,
                }
            }else {
                const body = {
                    id_externo: "0",
                    criterio,
                    totalAcum,
                    puntosAcum,
                    nota,
                    transaccion,
                }    
            }*/
            const body = {
                id_externo: "0",
                criterio,
                totalAcum,
                puntosAcum,
                nota,
                transaccion,
            }
            const response = await api.post(url, body, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            const data = await response.data;
            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code)
                console.log("Fuente error: ", data)
                this.listaOutpotFall.push(data)
                return data;
                throw new Error("Error desconocido");
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }

    premiosHomologados = async (uid) => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }
            const DataOfMe = await this.getDataMe()//sirve para ver si sigue valida la conexion
            if (!DataOfMe) {
                return console.log("no se pudo extablecer conexion con leal")
            }
            const url = "/com_comercios/premios-homologados/" + uid;
            const response = await api.get(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            const data = await response.data;
            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code)
                console.log("Fuente error: ", data)
                this.listaOutpotFall.push(data)
                return data
                //throw new Error("Error desconocido")
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }
    redimirPuntos = async (factura, id_premio, valor, uid) => {
        try {
            ///
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }
            const DataOfMe = await this.getDataMe()
            if (!DataOfMe) {
                return console.log("no se pudo extablecer conexion con DataOfMe")
            }
            const premiosHomologados = await this.premiosHomologados(uid)
            if (!premiosHomologados) {
                return console.log("no se pudo obtener los premios homologados")
            }
            const codigo_premio = premiosHomologados.data.premios.find(element => {
                return element.id_premio == id_premio
            });
            const url = "/usu_historial_puntos/redimir_puntos"
            const body = {
                id_comercio: DataOfMe.user.id_comercio,
                id_sucursal: parseInt(DataOfMe.user.id_sucursal),
                id_externo: DataOfMe.user.id_sucursal,
                factura,
                id_premio,
                codigo_premio: codigo_premio.codigo_premio,
                valor,
                uid
            }
            console.log(body)
            const response = await api.post(url, body, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
            )
            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code)
                console.log("Fuente error: ", data)
                this.listaOutpotFall.push(data)
                return data
                throw new Error("Error desconocido")
            }

        } catch (error) {
            console.log(error)
            return error;
        }
    }

    //hacer despues del metodo getDataMe
    refresh_token = async () => {
        return this.auth.refresh_token();
    }
    getListaErrores = () => {
        return this.listaOutpotFall;
    }
    L_getListaErrores = async (req, res) => {
        try {
            const data = this.getListaErrores();
            return res.status(200).json({
                message: "Lista de errores",
                data: data
            });

        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener la lista de errores",
                error: error
            });
        }
    }

    ///
    getTokenResponse = async (req, res) => {
        return this.auth.getTokenResponse(req, res);
    }

    L_getDataMeResponse = async (req, res) => {
        return this.auth.L_getDataMeResponse(req, res);
    }

    L_getTiposDocumento = async (req, res) => {
        try {
            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
            }

            const data = await this.getTiposDocumento();

            return res.status(200).json({
                message: "Tipos de documento obtenidos con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener los tipos de documento",
                error: error
            });
        }
    }
    L_getUsuariosByDocument = async (req, res) => {
        try {

            const { document } = req.params;

            let { soloCedula, agregar } = req.query;

            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
            }

            if (!soloCedula) {
                soloCedula = "n"
                console.log("cambiando soloCedula a n: " + soloCedula)
            }
            if (!agregar) {
                agregar = false
                console.log("cambiando agregar a false: " + agregar)
            }

            const arrayParamsFaltante = []
            if (!document) {
                if (!document) {
                    arrayParamsFaltante.push("document")
                }
                if (!soloCedula) {
                    arrayParamsFaltante.push("soloCedula(optional)")
                }
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: arrayParamsFaltante
                });
            }

            const data = await this.getUsuarioDocumento(document, soloCedula, agregar);

            if (!data) {
                return res.status(500).json({
                    message: "Error al obtener los datos",
                });
            }
            if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
                console.log("data: " + data)
                return res.status(200).json({
                    code: data.code,
                    message: data.message
                });
            }


            return res.status(200).json({
                message: "Usuarios obtenidos con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener los datos",
                error: error
            })
        }
    }
    L_getPremiosHomologadoPorUsuario = async (req, res) => {
        try {
            const { uid } = req.params;
            if (!uid) {
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: ["uid"]
                });
            }
            const data = await this.premiosHomologados(uid);
            if (!data) {
                return res.status(500).json({
                    message: "Error al obtener los premios homologados",
                });
            }
            if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
                console.log("data: " + data)
                return res.status(200).json({
                    code: data.code,
                    message: data.message
                });
            }
            return res.status(200).json({
                message: "Premios homologados obtenidos con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener los premios homologados",
                error: error
            })
        }
    }

    L_premiosHomologados = async (req, res) => {
        try {
            const { uid } = req.params;

            if (!uid) {
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: ["uid"]
                });
            }

            const data = await this.premiosHomologados(uid);

            if (!data) {
                return res.status(500).json({
                    message: "Error al obtener los premios homologados"
                });
            }

            // Devuelve el formato original del API de Leal: { code, data: { premios: [...] } }
            return res.status(200).json(data);
        } catch (error) {
            console.log(error);
            return res.status(500).json({
                message: "Error al obtener los premios homologados",
                error: error
            });
        }
    }

    L_registrarCliente = async (req, res) => {
        
        try {
            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
            }

            const {
                apellido,
                cedula,
                celular,
                cod_pais,
                id_ciudad,
                cumpleanos,
                email,
                genero,
                nombre,
                tipo_documento,
                plataforma_origen,
                tipo_registro
            } = req.body;

            const camposFaltante = [];

            if (!apellido) camposFaltante.push("apellido");
            if (!cedula) camposFaltante.push("cedula");
            if (!celular) camposFaltante.push("celular");
            if (!cod_pais) camposFaltante.push("cod_pais");
            if (!id_ciudad) camposFaltante.push("id_ciudad");
            if (!cumpleanos) camposFaltante.push("cumpleanos");
            if (!email) camposFaltante.push("email");
            if (!genero) camposFaltante.push("genero");
            if (!nombre) camposFaltante.push("nombre");
            if (!tipo_documento && tipo_documento !== 0) camposFaltante.push("tipo_documento");
            if (!plataforma_origen) camposFaltante.push("plataforma_origen");
            if (!tipo_registro) camposFaltante.push("tipo_registro");

            if (camposFaltante.length > 0) {
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: camposFaltante
                });
            }

            const data = await this.registrarCliente(req.body);

            if (!data) {
                return res.status(500).json({
                    message: "Error al registrar el cliente"
                });
            }

            if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
                return res.status(200).json({
                    code: data.code,
                    message: data.message,
                    data: data
                });
            }

            return res.status(200).json({
                message: "Cliente registrado con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al registrar el cliente",
                error: error
            })
        }
    }

}

export default new LealConexion();


