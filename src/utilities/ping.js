import ping from 'ping';

const checkServer = async (urlOrIp) => {
    let host = urlOrIp;

    try {
        // Intentamos limpiar la URL si contiene http/https
        if (urlOrIp.includes('://')) {
            host = new URL(urlOrIp).hostname;
        }

        const response = await ping.promise.probe(host, {
            timeout: 10
        });

        return response.alive;
    } catch (error) {
        if (process.env.NODE_ENV === "development") {
            console.log(`Error verificando conexión con: ${host}`, error);
        }
        return false;
    }
}

export default checkServer;