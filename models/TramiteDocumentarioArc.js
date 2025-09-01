const { INTEGER, STRING, BLOB } = require('sequelize');
const TramiteDocumentarioCab = require('./TramiteDocumentarioCab'); 
const db = require('../database/db');

const TramiteDocumentarioArc = db.define('TramiteDocumentarioArc', {
    IdCab: {
        type: INTEGER
    },
    NombreArchivo: {
        type: STRING
    }
}, {
    tableName: 'TramiteDocumentarioArc',
    timestamps: false
});

//TramiteDocumentarioArc.belongsTo(TramiteDocumentarioCab, { as: 'manager',foreignKey: 'IdCab' });

TramiteDocumentarioArc.associate = (models) => {
    TramiteDocumentarioArc.belongsTo(models.TramiteDocumentarioCab, {
        foreignKey: "IdCab"
    });
}


module.exports = TramiteDocumentarioArc;
