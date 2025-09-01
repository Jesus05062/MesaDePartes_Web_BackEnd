const express = require('express');
const cors = require('cors');
const dbConexion = require('../database/db');

class Server {

    constructor() {
        this.app = express();
        this.port = process.env.PORT;

        //Conectar a la base de datos
        this.conectarDB();

        //Midlewares
        this.midlewares();

        //rutas de mi aplicacion
        this.routes();
    }

    async conectarDB(){
        try {
            await dbConexion.authenticate();
            console.log("cONEXION CORRECTA")
        } catch (error) {
            throw  new Error(error);
        }
    }

    midlewares() {
        //CORS
        this.app.use(cors());

        //LECTURA Y PARSEO DEL BODY
        this.app.use(express.json());

        //directorio publico
        this.app.use(express.static('public'));
    }

    routes() {
        this.app.use('/tramite/', require('../routes/r_usuario'));
        this.app.use('/tramite/', require('../routes/r_TramiteDocumentarioCab'));
        this.app.use('/tramite/', require('../routes/r_ubigeo'));
        this.app.use('/tramite/', require('../routes/r_unidadOrganica'));
        this.app.use('/tramite/', require('../routes/r_TipoExpediente'));
        
        this.app.use('/tramite/', require('../routes/r_TramiteDocumentarioArc'));
        this.app.use('/tramite/', require('../routes/r_RespuestaDetalles'));
    }

    listen() {
        this.app.listen(this.port, () => {
            console.log(`Port ${this.port}`);
        });
    }

}

module.exports = Server;