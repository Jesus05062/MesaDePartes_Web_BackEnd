
const Usuario= require('../models/usuario')
const existeEmail = async( email='') =>{
        
    const existeEmail = await Usuario.findOne({
        where: {
            email: email
        }
    });


    if  (existeEmail)
    {
        if  (existeEmail.activado)
        {
            throw new Error('Ya existe un usuario con ese email');
        }
        else if (!existeEmail.activado)
        {
            throw new Error('Su cuenta esta pendiente de activacion, verifique su correo');
        }
    }


    return true;

}
const existeEmail2 = async( id = '', email = '') =>{
        
    const existeEmail = await Usuario.findOne({
        where: {
            email: email
        }
    });


    if  (existeEmail)
    {
        if  (existeEmail.id!== id)
        {
            throw new Error('Ya existe un usuario con ese email');
        }
        else if (!existeEmail.activado)
        {
            throw new Error('Su cuenta esta pendiente de activacion, verifique su correo');
        }
    }
   
    return true;

}

module.exports = {
    existeEmail,existeEmail2
}