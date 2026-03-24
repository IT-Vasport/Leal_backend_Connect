import axios from 'axios';

const api = axios.create({
    baseURL: "https://testapi.puntosleal.com/api",
    timeout: 5000
})

api.interceptors.request.use(config =>{
    console.log("Redireccion: " ,config.url);
    return config;
})

export default api;