import app from "./src/app.js"

const PORT = process.env.PORT || 5000;

async function startServer() {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor en http://localhost:${PORT}`)
    });
}


startServer();