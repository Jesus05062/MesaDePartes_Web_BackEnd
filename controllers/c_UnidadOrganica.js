const { response } = require('express');
const Unidad = require('../models/UnidadOrganica');



const getUnidadOrganica = async( req = Request , res = Response ) => {

    const uni = await Unidad.findAll({
        attributes: ['Descripcion']
    });

    res.json({ uni });
}

module.exports = { 
    getUnidadOrganica
}