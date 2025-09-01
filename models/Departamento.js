const { STRING } = require('sequelize');
const db = require('../database/db');

const Departamento = db.define('Departamento', {
    Descripcion: {
        type: STRING
    }    
}, {
    tableName: 'Departamento',
    timestamps: false
});

module.exports = Departamento;