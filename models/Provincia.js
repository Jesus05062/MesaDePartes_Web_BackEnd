const { STRING } = require('sequelize');
const db = require('../database/db');

const Provincia = db.define('Provincia', {
    Descripcion: {
        type: STRING
    },
    IdDepartamento: {
        type: STRING
    }
    
}, {
    tableName: 'Provincia',
    timestamps: false
});

module.exports = Provincia;