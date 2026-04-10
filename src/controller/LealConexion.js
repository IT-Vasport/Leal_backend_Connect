import api from "../api.js";
import NodeCache from "node-cache";
import { Conexiones2 } from "../utilities/conectionInteligent.js";
import { QueryTypes } from "sequelize";
/**
 * login -> me -> buscarUsuario -> cargarFactura -> premios homologados -> redimirPuntos
 */
class LealConexion {
    constructor() {
        this.cache = new NodeCache({
            stdTTL: 900,//15 minutos
            checkperiod: 60
        });
        this.TokenRefresh = 'Token Refresh here';
        this.TokenKey = 'Token_api_leal'
        this.listaOutpotFall = []
    }

    getToken = async () => {
        try {
            const body = {
                usuario: process.env.USERNAME_LEAL || '',
                contrasena: process.env.PASSWORD_LEAL || '',
            }
            //console.log(body)

            const response = await api.post('/com_usuarios/login', body);
            //console.log(JSON.stringify(response.data))
            const data = await response.data;
            //console.log(data)

            this.cache.set(this.TokenKey, data.token);
            this.TokenRefresh = data.refresh_token;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data)
                throw new Error("Error problema de autenticacion");

            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data)
                throw new Error("Error parametros faltantes");

            } else {
                console.log("codigo: " + data.code)
                console.log("Fuente error: ", data)
                this.listaOutpotFall.push(data)
                return data
                throw new Error("Error desconocido");
            }

        } catch (error) {
            console.log(error);
            return error;
        }

    }
    getDataMe = async () => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }
            const response = await api.get('/com_usuarios/me', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                //console.log(data)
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
                return data
                throw new Error("Error desconocido");
            }

        } catch (error) {
            console.log(error);
            return error;
        }


    }
    getSucursales = async () => {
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
            //console.log(DataOfMe)
            const response = await api.get('/com_sucursales/sucursales_comercio/' + DataOfMe.user.id_comercio, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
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
                this.listaOutpotFall.push(data)
                return data
            }

        } catch (error) {
            console.log(error);
            return error;
        }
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
    CNF_paises = async () => {
        try {
            const url = "https://testapi.puntosleal.com/api/cnf_paises";
            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }
            const response = await api.get(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            const data = await response.data;
            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data;
            }
            else if (data.code == process.env.PROBLEM_AUTH) {
                throw new Error("Error problema de autenticacion");
            }
            else if (data.code == process.env.PARAMETRO_FALTANTE) {
                throw new Error("Error parametro faltante");
            }
            else {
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


    getCiudades = async (codPais = 'SV') => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }
            const url = `/cnf_ciudades/${codPais}`;
            const response = await api.get(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.data;
            if (data.code == process.env.SUCCEFUL_PETICION) {
                console.log("[getCiudades] Éxito:", data);
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data);
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data);
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code);
                console.log("Fuente error: ", data);
                this.listaOutpotFall.push(data);
                throw new Error("Error desconocido");
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }
    L_getCiudades = async (req, res) => {
        try {
            const codPais = req.params.codPais || 'SV';
            const data = await this.getCiudades(codPais);
            if (!data) {
                return res.status(500).json({ message: "Error al obtener ciudades" });
            }
            if (data.code && data.code != process.env.SUCCEFUL_PETICION) {
                return res.status(200).json({ code: data.code, message: data.message });
            }
            console.log("[L_getCiudades] Éxito:", data);
            return res.status(200).json({
                message: "Ciudades obtenidas con exito",
                data: data
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({
                message: "Error al obtener ciudades",
                error: error
            });
        }
    }

    //hacer despues del metodo getDataMe
    refresh_token = async () => {
        try {
            const DatoOfMe = await this.getDataMe();

            const body = {
                uid_cms: DatoOfMe.user.uid_cms || "here uid_cms",
                refresh_token: this.TokenRefresh,
                id_sucursal: DatoOfMe.user.id_sucursal || "here id_sucursal"
            }
            const response = await api.post('/com_usuarios/refresh_token', body);
            const data = await response.json();
            if (data.code == 100) {
                this.cache.del(this.TokenKey);
                this.cache.set(this.TokenKey, data.token);
                this.TokenRefresh = data.refresh_token;
                return data;
            }
            else if (data.code == process.env.PROBLEM_AUTH) {
                throw new Error("Error problema de autenticacion");
            }
            else if (data.code == process.env.PARAMETRO_FALTANTE) {
                throw new Error("Error parametro faltante");
            }
            else {
                console.log("codigo: " + data.code)
                throw new Error("Error desconocido");
            }

        } catch (error) {
            console.log(error);
            return error;
        }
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
        try {
            const data = this.getToken();//no mostrar

            if (process.env.NODE_ENV == "development") {
                return res.status(200).json({
                    message: "Token obtenido con exito",
                    data: data
                });
            }
            else {
                return res.status(200).json({
                    message: "Token obtenido con exito",
                });
            }

        } catch (error) {
            console.log(error);
            return res.status(500).json({
                message: "Error al obtener el token",
                error: error
            });
        }
    }

    L_getDataMeResponse = async (req, res) => {
        try {
            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
            }

            const data = await this.getDataMe();

            return res.status(200).json({
                message: "Datos obtenidos con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener los datos",
                error: error
            });
        }
    }

    L_getSucursales = async (req, res) => {
        try {
            const token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
            }

            const data = await this.getSucursales();

            return res.status(200).json({
                message: "Sucursales obtenidas con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al obtener los datos",
                error: error
            });
        }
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

    L_cargarFactura = async (req, res) => {
        try {
            const { criterio, totalAcum, puntosAcum, nota, transaccion } = req.body;
            const token = this.cache.get(this.TokenKey);
            const campoFaltante = []
            if (!token) {
                await this.getToken();
            }
            if (!criterio || !totalAcum || !transaccion) {
                if (!criterio) {
                    campoFaltante.push("criterio")
                }
                if (!totalAcum) {
                    campoFaltante.push("totalAcum")
                }
                if (!puntosAcum) {
                    campoFaltante.push("puntosAcum")
                }
                if (!transaccion) {
                    campoFaltante.push("transaccion")
                }
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: campoFaltante
                });
            }
            const data = await this.cargarFactura(criterio, totalAcum, puntosAcum, nota, transaccion);
            if (!data) {
                return res.status(500).json({
                    message: "Error al cargar la factura",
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
                message: "Factura cargada con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al cargar la factura",
                error: error
            })
        }
    }

    L_redimirPuntos = async (req, res) => {
        try {
            const { factura, id_premio, valor, uid } = req.body;
            const token = this.cache.get(this.TokenKey);
            const camposFaltante = []
            if (!token) {
                await this.getToken();
            }
            if (!factura || !id_premio || !valor || !uid) {
                if (!factura) {
                    camposFaltante.push("factura")
                }
                if (!id_premio) {
                    camposFaltante.push("id_premio")
                }
                if (!valor) {
                    camposFaltante.push("valor")
                }
                if (!uid) {
                    camposFaltante.push("uid")
                }
                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: camposFaltante
                });
            }
            const data = await this.redimirPuntos(factura, id_premio, valor, uid);
            if (!data) {
                return res.status(500).json({
                    message: "Error al redimir los puntos",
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
                message: "Puntos redimidos con exito",
                data: data
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                message: "Error al redimir los puntos",
                error: error
            })
        }
    }
    EjemploCargarFactura = async (req, res) => {
        res.status(200).json({
            title: "JSON de ejemplo para cargar factura",
            "url": "/leal/cargarFactura",
            "ejemplo": {
                "criterio": "123456789",
                "totalAcum": 10000,//puntos sin calcular
                "puntosAcum": 1000,//puntos ya recalculados
                "nota": "Trasaccion prueba con backend",
                "transaccion": {
                    "clave": "FDV-1240",
                    "noFactura": "FDV-1240",
                    "fecha": "2023-08-26 21:05:48",
                    "fechaApertura": "2023-08-26 21:05:48",
                    "fechaCierre": "2023-08-26 21:05:48",
                    "totalPersonas": 1,
                    "formaPago": "EFECTIVO, Tarjeta, Bono",
                    "codVendedor": "juancho",
                    "subTotal": 8000,
                    "propina": 0,
                    "impuestoTotal": 3000,
                    "descuentoTotal": 1000,
                    "items": [
                        {
                            "idLinea": 1,
                            "codigoItem": "dent-1234",
                            "descripcion": "pasta dental",
                            "descripcionAdicional": "categoria dental",
                            "cantidad": 2,
                            "precioTotal": 50000,
                            "precioUnidad": 8000,
                            "impuestoUnidad": 2000,
                            "tipoImpuesto": "iva 19%",
                            "idExternoCategoria": "",
                            "nombreCategoria": ""
                        },
                        {
                            "idLinea": 2,
                            "codigoItem": "producto-321",
                            "descripcion": "producto test",
                            "descripcionAdicional": "producto test",
                            "cantidad": 1,
                            "precioTotal": 50000,
                            "precioUnidad": 8000,
                            "impuestoUnidad": 2000,
                            "tipoImpuesto": "iva 19%",
                            "idExternoCategoria": "",
                            "nombreCategoria": ""
                        }
                    ]
                }
            }
        })
    }

    EjemploredimirPuntos = async (req, res) => {
        res.status(200).json({
            title: "JSON de ejemplo para redimir puntos",
            url: "/leal/redimirPuntos",
            "ejemplo": {
                "factura": "1622993269",
                "id_premio": 10336,
                "valor": 200,
                "uid": "A5380D374DD5G6G2DB38BAA3158986B2"
            }
        })
    }
    //
    EjemploGetUsuario = async (req, res) => {
        res.status(200).json({
            Title: "JSON de ejemplo para obtener usuario",
            url: "/leal/getUsuariosByDocument/:document?soloCedula=s&agregar=false",
            soloCedula: "Si quiere busca solo con dui/documento unico siendo 'si' = s , 'no' = n (opcional  si no se coloca se toma por defecto 'n')",
            agregar: "Si quiere que se agrege directamente despues de buscar false o true(opcional si no se coloca se toma por defecto false)"
        })
    }
    //
    EjemploPremioHomologado = async (req, res) => {
        res.status(200).json({
            Title: "JSON de ejemplo para obtener premios homologados",
            url: "/leal/getPremiosHomologadoPorUsuario/:document",
            document: "siendo el documento unico del usuario"
        })
    }

    /**
     * URL:  /armarFactura
     *  [Transaction No_] = '190226' AND [Store No_] = 'B001' AND [POS Terminal No_] = 'POS001'
     * Queda Pendiente:
     * * Conversion de puntos.
     * * ver si se compartira el codigo interno de item y/o factura 
     */
    CargarDatosParaFactura = async (req, res) => {
        try {
            const { Transaction_No_, Store_No_, POS_Terminal_No_, usuario } = req.body;
            if (!Transaction_No_ || !Store_No_ || !POS_Terminal_No_) {
                let Lista = []
                if (!Transaction_No_) Lista.push("Transaction_No_")
                if (!Store_No_) Lista.push("Store_No_")
                if (!POS_Terminal_No_) Lista.push("POS_Terminal_No_")

                return res.status(500).json({
                    message: "Error parametro faltante",
                    parametros_Faltante: Lista
                });
            }

            const ConexionBDSala = await Conexiones2(req, usuario != null ? usuario.toUpperCase() : "GABRIEL.AGUIRRE", Store_No_);
            if (!ConexionBDSala) {
                return res.status(500).json({
                    message: "Error al conectarse con la sala contate al soporte"
                })
            }
            const sql_Transation = "SELECT th.[Store No_], th.[POS Terminal No_], th.[Transaction No_], ABS(th.[Gross Amount]) as subTotal, tt.Description, th.[Staff ID] as codVendedor FROM dbo.[FB$LSC Transaction Header$5ecfc871-5d82-43f1-9c54-59685e82318d] as th INNER JOIN dbo.[FB$LSC Trans_ Payment Entry$5ecfc871-5d82-43f1-9c54-59685e82318d] as p ON th.[Transaction No_] = p.[Transaction No_] AND th.[Store No_] = p.[Store No_] AND th.[POS Terminal No_] = p.[POS Terminal No_] inner JOIN dbo.[FB$LSC Tender Type$5ecfc871-5d82-43f1-9c54-59685e82318d] tt ON p.[Tender Type] = tt.Code and p.[Store No_] = tt.[Store No_] WHERE th.[Transaction No_] = ? AND th.[Store No_] = ? AND th.[POS Terminal No_] = ? ORDER BY th.[Date] DESC;";
            const TransactionInformatio = await ConexionBDSala.query(sql_Transation, {
                type: QueryTypes.SELECT,
                replacements: [Transaction_No_, Store_No_, POS_Terminal_No_],
                logging: console.log
            })

            const sql_Items = "SELECT se.[Item No_], i.Description ,se.Price, ABS(se.Quantity) as cantidad , ABS(se.[Net Price]) as precioNeto, ABS(se.[Total Rounded Amt_]) as subTotal FROM dbo.[FB$LSC Trans_ Sales Entry$5ecfc871-5d82-43f1-9c54-59685e82318d] as se INNER JOIN dbo.[FB$Item$437dbf0e-84ff-417a-965d-ed2bb9650972] as i ON se.[Item No_] = i.No_ WHERE se.[Transaction No_] = ? AND se.[Store No_] = ? AND se.[POS Terminal No_] = ?; "
            const itemsInformation = await ConexionBDSala.query(sql_Items, {
                type: QueryTypes.SELECT,
                replacements: [Transaction_No_, Store_No_, POS_Terminal_No_],
                logging: console.log
            })
            
            const iva = await  itemsInformation.forEach(element => {
                
                element.impuestoUnidad =(element.Price - element.precioNeto)
                element.tipoImpuesto = `iva ${Math.round((element.impuestoUnidad)/ element.precioNeto *100)}%`
                return element
            });


            return res.status(200).json({
                message: "informacion Obenida con exito",
                data: {
                    datosFactura: TransactionInformatio,
                    itemsInformation
                },

            })
            
            //res.redirect("https://externo.farmacialabuena.com/api-buena-movil")

        } catch (err) {
            console.log(err)
            return res.status(500).json({
                message: "Error al obtener la informacion",
                error: err
            })
        }
    }

}

export default new LealConexion();


