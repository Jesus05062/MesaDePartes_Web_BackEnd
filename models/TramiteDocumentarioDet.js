const { INTEGER, STRING, DATE } = require('sequelize');
const TramiteDocumentarioCab = require('./TramiteDocumentarioCab'); 

const db = require('../database/db');

const TramiteDocumentarioDet = db.define('TramiteDocumentarioDet', {
    IdCab: {
        type: INTEGER
    },
    IdUnidRem: {
        type: STRING
    },
    IdUnidDes: {
        type: STRING
    },
    Asunto: {
        type: STRING
    },
    Estado: {
        type: STRING
    },

    FechaRegistro: {
        type: DATE
    },
    IdPadre: {
        type: INTEGER
    },
    IdUnidRem:{
        type: STRING
    },
    IdUnidDes:{
        type: STRING
    },
    IdEscDet:{
        type: INTEGER
    },
    Respuesta:{
        type: STRING
    },        
    Observacion:{
        type: STRING
    }
}, {
    tableName: 'TramiteDocumentarioDet',
    timestamps: false
});


TramiteDocumentarioDet.associate = (models) => {
    TramiteDocumentarioDet.belongsTo(models.TramiteDocumentarioCab, {
        foreignKey: "IdCab"
    });
}


module.exports = TramiteDocumentarioDet;
