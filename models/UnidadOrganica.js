const { STRING } = require('sequelize');
const db = require('../database/db');

const UnidadOrganica = db.define('UnidadOrganica', {
    Descripcion: {
        type: STRING
    }    
}, {
    tableName: 'UnidadOrganica',
    timestamps: false
});

module.exports = UnidadOrganica;