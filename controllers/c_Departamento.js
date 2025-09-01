const { response } = require('express');
const Departamento = require('../models/Departamento');
const Provincia = require('../models/Provincia');
const Distrito = require('../models/Distrito');



const getDepartamento = async( req = Request , res = Response ) => {

    const dpto = await Departamento.findAll({
        attributes: ['id','Descripcion']
    });

    res.json({ dpto });
}
const getProvincia = async( req = Request , res =  Response ) => {

    const { id } = req.params;

    const Pvto = await Provincia.findAll({
        where: {
            IdDepartamento: id
        }
    });
    if( Pvto ) {
        res.json(Pvto);
    } else {
        res.status(404).json({
            msg:` No existen datos`
        });
    }
}
const getDistrito = async( req = Request , res =  Response ) => {

    const { id } = req.params;

    const Dist = await Distrito.findAll({
        where: {
            IdProvincia: id
        }
    });
    if( Dist ) {
        res.json(Dist);
    } else {
        res.status(404).json({
            msg:` No existen datos`
        });
    }
}
module.exports = { 
    getDepartamento,getProvincia,getDistrito
}