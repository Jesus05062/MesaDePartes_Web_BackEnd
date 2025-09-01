const { STRING } = require('sequelize');
const db = require('../database/db');

const TipoExpediente = db.define('TipoExpediente', {
    Descripcion: {
        type: STRING
    }    
}, {
    tableName: 'TipoExpediente',
    timestamps: false
});

module.exports = TipoExpediente;