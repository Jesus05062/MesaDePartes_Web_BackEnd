//const { DataTypes } =require('sequalize');
const { INTEGER } = require('sequelize');
const db = require('../database/db');
const { STRING } = require('sequelize');
const { DATE } = require('sequelize');
const TramiteDocumentarioCab = require('./TramiteDocumentarioCab'); 
const Usuario = db.define('Usuarios', {
    id :{
        type:INTEGER,
        primaryKey : true,
    },
    email: {
        type:STRING
    },
    Password: {
        type: STRING
    },
    Nombres: {
        type: STRING
    },
    ApellidoPaterno: {
        type: STRING
    },
    ApellidoMaterno: {
        type: STRING
    },
    intentos: {
        type: Number,
        default: 0
    },
    estado: {
        type: Boolean,
        default: true
    },
    documento:{
        type:Number,
        required: [true, 'El documento es obligatorio']
    },
    activado:{
        type:Boolean,
        default:false
    },
    celular: {
        type: STRING
    },
    nacimiento: {
        type: STRING
    },
    direccion: {
        type: STRING
    },
    departamento: {
        type: STRING
    },
    provincia: {
        type: STRING
    },
    distrito: {
        type: STRING
    },
    TipoDocumento: {
        type: STRING
    },
    codigo: {
        type: STRING
    },
    fechacodigo: {
        type: DATE
    },
    razonsocial:{
        type:STRING
    },
    sexo:{
        type:STRING
    }
}, {    
    timestamps: false
});



  
  Usuario.hasOne(TramiteDocumentarioCab, { foreignKey: 'IdUsuario' , as: 'Tramite'});

module.exports = Usuario;