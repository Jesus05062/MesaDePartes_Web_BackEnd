const { response } = require('express');
const tipoE = require('../models/TipoExpediente');



const getTipoExpediente = async( req = Request , res = Response ) => {

    const tipo = await tipoE.findAll({
        attributes: ['Descripcion']
    });

    res.json({ tipo });
}

module.exports = { 
    getTipoExpediente
}