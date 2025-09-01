const { INTEGER, STRING, DATE, BOOLEAN } = require('sequelize');
const TramiteDocumentarioDet = require('./TramiteDocumentarioDet'); 
const TramiteDocumentarioArc = require('./TramiteDocumentarioArc'); 
const Usuario = require('./usuario'); 
const db = require('../database/db');

const TramiteDocumentarioCab = db.define('TramiteDocumentarioCab', {
    Id :{
        type:INTEGER
    },
    TipoDocumento: {
        type: STRING
    },
    Documento: {
        type: STRING
    },
    Folios: {
        type: INTEGER
    },
    Fecha: {
        type: DATE
    },
    Departamento:{
        type: STRING
    },
    Provincia:{
        type: STRING
    },
    Distrito:{
        type: STRING
    },
    Direccion:{
        type: STRING
    },
    Telefono:{
        type: STRING
    },
    CorreoElectronico:{
        type: STRING
    },
    Asunto:{
        type: STRING
    },
    Observacion:{
        type : String
    },
    Unidades:{
        type: STRING
    },
    Estado:{
        type: BOOLEAN
    },
    Recibido:{
        type: BOOLEAN
    },
    EstadoTramite:{
        type: STRING
    },
    DocumentoFirmante:{
        type: STRING
    },
    NombreFirmante:{
        type: STRING
    },
    CargoFirmante:{
        type: STRING
    },
    urlAnexo:{
        type: STRING
    },
    Expediente:{
        type: STRING
    },
    FechaModificacion:{
        type: DATE
    },
    IdEscCab:{
        type: INTEGER
    },
    IdUsuario:{
        type: STRING
    }
}, {
    tableName: 'TramiteDocumentarioCab',
    timestamps: false
});

TramiteDocumentarioCab.hasMany(TramiteDocumentarioDet, { foreignKey: 'IdCab', as: 'detalle' });
TramiteDocumentarioCab.hasMany(TramiteDocumentarioArc, { foreignKey: 'IdCab' , as: 'archivo'});

//TramiteDocumentarioCab.belongsTo(Usuario, { foreignKey: 'IdUsuario', as: 'usuario' });
TramiteDocumentarioCab.associate = (models) => {
    TramiteDocumentarioCab.belongsTo(models.Usuario, {
        foreignKey: "IdUsuario", constraints:false
    });
}



module.exports = TramiteDocumentarioCab;
