import api from "../api.js";
import authController from "./authController.js";

class UbicacionController {
    constructor() {
        this.auth = authController;
        this.cache = this.auth.cache;
        this.TokenKey = this.auth.TokenKey;
        this.listaOutpotFall = [];
    }

    getToken = async () => {
        return this.auth.getToken();
    }

    getDataMe = async () => {
        return this.auth.getDataMe();
    }

    getSucursales = async () => {
        try {
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const DataOfMe = await this.getDataMe();
            if (!DataOfMe) {
                console.log("no se pudo extablecer conexion con leal");
                return;
            }

            const response = await api.get('/com_sucursales/sucursales_comercio/' + DataOfMe.user.id_comercio, {
                headers: {
                    'Authorization': `Bearer ${token}`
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
                this.listaOutpotFall.push(data);
                return data;
            }
        } catch (error) {
            console.log(error);
            return error;
        }
    }

    CNF_paises = async () => {
        try {
            const url = "https://testapi.puntosleal.com/api/cnf_paises";
            let token = this.cache.get(this.TokenKey);
            if (!token) {
                await this.getToken();
                token = this.cache.get(this.TokenKey);
            }

            const response = await api.get(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.data;
            if (data.code == process.env.SUCCEFUL_PETICION) {
                return data;
            } else if (data.code == process.env.PROBLEM_AUTH) {
                throw new Error("Error problema de autenticacion");
            } else if (data.code == process.env.PARAMETRO_FALTANTE) {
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
            console.log(error);
            return res.status(500).json({
                message: "Error al obtener los datos",
                error: error
            });
        }
    }
}

export default new UbicacionController();