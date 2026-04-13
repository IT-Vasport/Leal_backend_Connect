import api from "../api.js";
import NodeCache from "node-cache";

class authController {
    constructor() {
        this.cache = new NodeCache({
            stdTTL: 900,//15 minutos
            checkperiod: 60
        });
        this.TokenRefresh = "Token Refresh here";
        this.TokenKey = "Token_api_leal";
        this.listaOutpotFall = [];
    }

    getToken = async () => {
        try {
            const body = {
                usuario: process.env.USERNAME_LEAL || "",
                contrasena: process.env.PASSWORD_LEAL || "",
            };

            const response = await api.post("/com_usuarios/login", body);
            const data = await response.data;

            this.cache.set(this.TokenKey, data.token);
            this.TokenRefresh = data.refresh_token;

            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                this.listaOutpotFall.push(data);
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                this.listaOutpotFall.push(data);
                throw new Error("Error parametros faltantes");
            } else {
                console.log("codigo: " + data.code);
                console.log("Fuente error: ", data);
                this.listaOutpotFall.push(data);
                return data;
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
            const response = await api.get("/com_usuarios/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = await response.data;

            if (data.code == process.env.SUCCEFUL_PETICION) {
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
                return data;
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }

    refresh_token = async () => {
        try {
            const DatoOfMe = await this.getDataMe();

            const body = {
                uid_cms: DatoOfMe.user.uid_cms || "here uid_cms",
                refresh_token: this.TokenRefresh,
                id_sucursal: DatoOfMe.user.id_sucursal || "here id_sucursal"
            };
            const response = await api.post("/com_usuarios/refresh_token", body);
            const data = await response.data;
            if (data.code == 100) {
                this.cache.del(this.TokenKey);
                this.cache.set(this.TokenKey, data.token);
                this.TokenRefresh = data.refresh_token;
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
                throw new Error("Error parametro faltante");
            } else {
                console.log("codigo: " + data.code);
                throw new Error("Error desconocido");
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }

    getTokenResponse = async (req, res) => {
        try {
            const data = this.getToken();//no mostrar

            if (process.env.NODE_ENV == "development") {
                return res.status(200).json({
                    message: "Token obtenido con exito",
                    data: data
                });
            }
            return res.status(200).json({
                message: "Token obtenido con exito",
            });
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
            console.log(error);
            return res.status(500).json({
                message: "Error al obtener los datos",
                error: error
            });
        }
    }
}

export default new authController();
