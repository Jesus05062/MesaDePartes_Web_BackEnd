const { INTEGER, STRING, DATE,BOOLEAN } = require('sequelize');
const db = require('../database/db');


const RespuestaDetalles = db.define('RespuestaDetalles', {
    Id: {
        type: INTEGER
    },
    IdCabecera: {
        type: INTEGER
    },
    IdDetalle: {
        type: INTEGER
    },
    Respuesta: {
        type: STRING
    },
    FechaRespuesta: {
        type: DATE
    },
    Recibido: {
        type: BOOLEAN
    },
    FechaRecepcion:{
        type: DATE
    },
    NombreArchivo:{
        type: STRING
    },
    urlAnexo:{
        type: STRING
    },
    TipoDocumento :{
        type: STRING
    },
    Documento :{
        type: STRING
    },
}, {
    tableName: 'RespuestaDetalles',
    timestamps: false
});


module.exports = RespuestaDetalles;
