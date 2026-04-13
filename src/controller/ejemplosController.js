class ejemplosController {
    EjemploCargarFactura = async (req, res) => {
        res.status(200).json({
            title: "JSON de ejemplo para cargar factura",
            "url": "/leal/cargarFactura",
            "ejemplo": {
                "criterio": "123456789",
                "totalAcum": 10000,
                "puntosAcum": 1000,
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

    EjemploGetUsuario = async (req, res) => {
        res.status(200).json({
            Title: "JSON de ejemplo para obtener usuario",
            url: "/leal/getUsuariosByDocument/:document?soloCedula=s&agregar=false",
            soloCedula: "Si quiere busca solo con dui/documento unico siendo 'si' = s , 'no' = n (opcional  si no se coloca se toma por defecto 'n')",
            agregar: "Si quiere que se agrege directamente despues de buscar false o true(opcional si no se coloca se toma por defecto false)"
        })
    }

    EjemploPremioHomologado = async (req, res) => {
        res.status(200).json({
            Title: "JSON de ejemplo para obtener premios homologados",
            url: "/leal/getPremiosHomologadoPorUsuario/:document",
            document: "siendo el documento unico del usuario"
        })
    }
}

export default new ejemplosController();