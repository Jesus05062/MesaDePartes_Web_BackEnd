const { STRING } = require('sequelize');
const db = require('../database/db');

const Distrito = db.define('Distrito', {
    Descripcion: {
        type: STRING
    },
    IdDepartamento: {
        type: STRING
    },
    IdProvincia: {
        type: STRING
    }
}, {
    tableName: 'Distrito',
    timestamps: false
});

module.exports = Distrito;