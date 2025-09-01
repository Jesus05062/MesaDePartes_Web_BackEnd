const { response } = require('express');
const Usuario = require('../models/usuario');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const CryptoJS = require('crypto-js');
const dbConexion = require('../database/db');
const { Sequelize } = require('sequelize');
const { errorMonitor } = require('nodemailer/lib/xoauth2');
const { Error } = require('sequelize');
const { Op } = require('sequelize'); 
const {existeEmail2} = require('../helpers/db_validator');
const sequelize = dbConexion;

const loginDos = async(req, res = response) => {

    const {documento, password} = req.body;

    try {

        const usuario = await Usuario.findOne({
            where: {
                documento: documento
            }
        });
        if (!usuario) {
            return res.status(400).json({
                msg: 'El documento ingresado no se encuentra registrado'
            })
        }
        if (!usuario.activado) {
            return res.status(400).json({
                msg: 'Su cuenta aun no esta activa verifique su bandeja de correo'
            })
        }
        if (!usuario.estado) {
            return res.status(400).json({
                msg: 'Su cuenta esta bloqueada - Comunicarse con el Municipio'
            });
        }
        const valid = await bcrypt.compare(password, usuario.Password);
        if (!valid){
        //if (password !== usuario.Password) {
            usuario.intentos++;
            if (usuario.intentos >= 3) {
                usuario.estado = false;
                await usuario.save();
                return res.status(400).json({
                    msg: 'Estado de la cuenta suspendido, comuníquese con el Municipio'
                });
            }

            await usuario.save();
            return res.status(400).json({
                msg: `Contraseña incorrecta - llevas ${usuario.intentos} intentos fallidos de 3`
            });   
        }

        // Si la contraseña es correcta, se reinicia el contador de intentos fallidos
        usuario.intentos = 0;
        await usuario.save();

        res.json({
            usuario: {
                id: usuario.id,
                Nombres: usuario.Nombres,
                ApellidoPaterno: usuario.ApellidoPaterno,
                ApellidoMaterno: usuario.ApellidoMaterno,
                documento: usuario.documento,
                departamento: usuario.departamento,
                provincia : usuario.provincia,
                distrito : usuario.distrito,
                direccion : usuario.direccion,
                email : usuario.email,
                celular : usuario.celular
            }
        });

    } catch (error) {
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }

}
const getUsuarios = async( req = Request , res = Response ) => {

    const usuarios = await Usuario.findAll({
        attributes: ['email','Nombres' ,'ApellidoPaterno', 'ApellidoMaterno', 'documento','celular','direccion','departamento','provincia','distrito','TipoDocumento']
    });

    res.json({ usuarios });
}
const getUsuario = async( req = Request , res =  Response ) => {

    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
            attributes: ['email','Nombres' ,'ApellidoPaterno', 'ApellidoMaterno', 'documento','celular','direccion','departamento','provincia','distrito','TipoDocumento']
    });
    if( usuario ) {
        res.json(usuario);
    } else {
        res.status(404).json({
            msg:` No existe un usuario con el id ${ id }`
        });
    }


}
const postUsuario = async( req = Request , res = Response ) => {
    const { body } = req;
    try {
        //transaction = await sequelize.transaction();
       // await sequelize.transaction(async (transactionInstance) => {
        //const existingUsuario = await Usuario.findOne({ documento: body.documento });
        const existingUsuario = await Usuario.findOne({
            where: {
                documento: body.documento
            }
        });
            if (existingUsuario) {
                return res.status(400).json({
                    msg: 'ya existe una cuenta con ese documento'
                });          
            }    

       const usuario = new Usuario(body); 
       await usuario.save();
       const usuario2 = await Usuario.findOne({ where: { documento:usuario.documento } });

        const claveSecreta = 'Sistemas2024*';
        const idAEncriptar = usuario2.id.toString();
       const iv = CryptoJS.lib.WordArray.random(16);     
       const IdEncrip = CryptoJS.AES.encrypt(idAEncriptar, claveSecreta, { iv }).toString();

        try {    
  
            const transporter = nodemailer.createTransport({
                host: 'mail.munisayan.gob.pe',
                port: 26,
                secure: false,
                auth: {
                    user: 'helpdesk@munisayan.gob.pe',
                    pass: 'Sistemas2024*'
                },
                tls:{
                    rejectUnauthorized:false
                }
            });
            await transporter.sendMail({
                from: 'helpdesk@munisayan.gob.pe',
                to: body.email,
                cc: 'helpdesk@munisayan.gob.pe',
                subject: 'Confirmación de registro',
                //text: 'Gracias por registrarte en nuestro sitio.'
                html: `
                <div style="font-family: Arial, serif, EmojiFont; justify-content: center; text-align: center; padding: 20px; background-color: rgb(255, 255, 255) !important;" data-ogsb="rgb(240, 240, 240)">
                <div style="box-shadow:0px 2px 4px rgba(126,142,177,0.12); border-radius:10px; background-color:#3A7A31; padding:20px 0 0 0; width:100%">
                    <table cellpadding="0" cellspacing="0" style="width:100%; border:0; margin-bottom:15px">
                        <tbody>
                            <tr>
                                <td style="font-size:16px; text-align:left; color:#E3F71D; padding-left:18px; font-weight:400; padding-bottom:3px">Registro de Usuario </td>
                            </tr>
                        </tbody>
                    </table>
                    <div style="background-color: rgb(230, 230, 226) !important; color: rgb(0, 0, 0) !important; padding: 25px; text-align: center;" data-ogsc="rgb(31, 33, 45)" data-ogsb="rgb(255, 255, 255)">
                    <h3 style="text-align:center ; color:#3A7A31 ;-webkit-text-stroke-width: 0.2px;
                            -webkit-text-stroke-color:#E3F71D;">Hola, <strong>`+ body.Nombres + ' '+ body.ApellidoPaterno + ' '+ body.ApellidoMaterno + body.razonsocial +  `</strong></h3>
                        <div style="margin-top:15px">¡Todo listo! Tus datos han sido verificados con éxito. Ahora, solo falta un paso más. Haz clic en el siguiente enlace para completar tu registro:</div>
                        <div style="margin-top:35px; margin-bottom:30px">
                            <a href="http://127.0.0.1:5500/activar_cuenta.html?Tok=` +  IdEncrip.trim() +  `" target="_blank" rel="noopener noreferrer" data-auth="NotApplicable" style="box-shadow: rgb(151, 196, 254) 0px 1px 0px 0px inset; background-color:#3A7A31 !important; border-radius: 6px; border: 1px solid rgb(163, 245, 179); color: rgb(255, 255, 255); font-size: 15px; padding: 6px 24px; text-decoration: none;" data-linkindex="0" data-ogsb="rgb(61, 148, 246)">Activar Cuenta </a>
                        </div>
                        <p>¿No solicitaste esto? ¡No hay problema! Puedes ignorar este mensaje sin preocupaciones.</p>
                        <div class="x_row" style="color: rgb(158, 163, 182) !important; font-size: 0.85em; border-top: 1px solid rgb(238, 238, 238); margin-top: 20px; padding-top: 6px; text-align: justify;" data-ogsc="rgb(116, 120, 138)">
                            <ul style="margin-bottom:0; padding-left:15px">
                                <li>Al acceder a este sistema, te comprometes a mantener un seguimiento de tus documentos enviados mediante la sección 'Mis Trámites'.</li>
                            </ul>
                        </div>
                    </div>
                </div>
                
            <div style="text-align: center; font-size: 0.75em; color: rgb(175, 175, 175) !important; padding: 15px 25px 0px;" data-ogsc="rgb(137, 137, 137)">
            <img data-imagetype="External" src="https://munisayan.gob.pe/Rentas/Recursos/logo1.png" height="60" alt="Footer logo" style="margin-bottom:8px">
            <div>© 2024 - Derechos Reservados Municipalidad Distrital de Sayán Gestión 2023-2026. </div>
                </div>
            </div>`    
            
            });

        } catch (error) {
          // await transaction.rollback();
           const customError = new Error('Error al enviar el correo, verifique su correo');
            customError.code = '406'; 
            throw customError;
        } 
        //await transaction.commit();
        res.json( usuario );
   // });
    } catch (error) {
      //await transaction.rollback();
        if (error.code === '406') {
            return res.status(406).json({
                msg: error.message
            });
        }
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
}
const putUsuario = async( req = Request , res = Response ) => {

    //const { id }   = req.params;
    const { body } = req;

    try {
        const claveSecreta = 'Sistemas2024*';  
        const decryptedId = CryptoJS.AES.decrypt(body.id, claveSecreta).toString(CryptoJS.enc.Utf8);

    
        const usuario = await Usuario.findByPk( decryptedId );
        if ( !usuario ) {
            return res.status(404).json({
                msg: 'No existe un usuario con el id ' + id
            });
        }

        //await usuario.update( body );
        //res.json( usuario );


        const { Password, activado, nacimiento, direccion,departamento,provincia,distrito } = body;


        var saltRounds = bcrypt.genSaltSync(10);
        var hashedPassword = bcrypt.hashSync(Password, saltRounds);


        await usuario.update({
            Password : hashedPassword,
            activado : true,
            nacimiento,
            direccion,
            departamento,
            provincia,
            distrito,
            estado :true
        });

        res.json({
            msg: 'Usuario actualizado correctamente',
            usuario: {
                id: usuario.id,
                Nombres: usuario.Nombres,
                ApellidoPaterno: usuario.ApellidoPaterno,
                ApellidoMaterno: usuario.ApellidoMaterno,
                documento: usuario.documento
            }
        });


    } catch (error) {
        res.status(500).json({
            msg: 'Hable con el administrador'
        })    
    }   
}
const deleteUsuario = async( req = Request , res =  Response ) => {

    const { id } = req.params;

    const usuario = await Usuario.findByPk( id );
    if ( !usuario ) {
        return res.status(404).json({
            msg: 'No existe un usuario con el id ' + id
        });
    }

    await usuario.destroy();

    res.json({
        msg: 'Usuario eliminado correctamente'
    });
}
const getUsuarioAct = async( req = Request , res =  Response ) => {

    const { body } = req;
    const claveSecreta = 'Sistemas2024*';  
    const decryptedId = CryptoJS.AES.decrypt(body.id, claveSecreta).toString(CryptoJS.enc.Utf8);
    const usuario = await Usuario.findByPk(decryptedId, {
        attributes: ['activado','Nombres' ,'ApellidoPaterno', 'ApellidoMaterno','razonsocial']
    });
    if (usuario) {
        const activado = usuario.activado ? true : false;
        res.json({ ...usuario.toJSON(), activado });
    } else {
        res.status(404).json({
            msg: `No existe un usuario con el id ${id}`
        });
    }
}
const putSolicitudRestablecerPassword  = async( req = Request , res = Response ) => {
    const { body } = req;

    try {
        const { documento} = body;
        const usuario = await Usuario.findOne({ where: { documento } });
        if (!usuario) {
            return res.status(404).json({
                msg: 'No existe un usuario con el documento ' + documento
            });
        }

        
        const codigoAleatorio = generarCodigoAleatorio();

       // var fecha = new Date();
       // fecha.setTime(fecha.getTime() - Math.abs(fecha.getTimezoneOffset() / 60));
        //console.log("Timezone Offset =>",Math.abs(fecha.getTimezoneOffset() / 60))
        //console.log("Fecha =>",fecha.toLocaleString())
        
        const fecha = new Date();
        fecha.setTime(fecha.getTime() - Math.abs(fecha.getTimezoneOffset() * 60000)); 
        const fechaFormateada = `${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}-${fecha.getDate().toString().padStart(2, '0')} ${fecha.getHours().toString().padStart(2, '0')}:${fecha.getMinutes().toString().padStart(2, '0')}:${fecha.getSeconds().toString().padStart(2, '0')}`;

        await usuario.update({           
            fechacodigo: fechaFormateada,
            codigo: codigoAleatorio
        });

        const transporter = nodemailer.createTransport({
            host: 'mail.munisayan.gob.pe',
            port: 26,
            secure: false,
            auth: {
                user: 'helpdesk@munisayan.gob.pe',
                pass: 'Sistemas2024*'
            },
            tls:{
                rejectUnauthorized:false
            }
        });

        await transporter.sendMail({
            from: 'helpdesk@munisayan.gob.pe',
            to: usuario.email,
            cc: 'helpdesk@munisayan.gob.pe',
            subject: 'Restablecimiento de Contraseña',
            //text: 'Gracias por registrarte en nuestro sitio.'
            html: `
            <div style="font-family: Arial, serif, EmojiFont; justify-content: center; text-align: center; padding: 20px; background-color: rgb(255, 255, 255) !important;" data-ogsb="rgb(240, 240, 240)">
            <div style="box-shadow:0px 2px 4px rgba(126,142,177,0.12); border-radius:10px; background-color:#3A7A31; padding:20px 0 0 0; width:100%">
                <table cellpadding="0" cellspacing="0" style="width:100%; border:0; margin-bottom:15px">
                    <tbody>
                        <tr>
                            <td style="font-size:16px; text-align:left; color:#E3F71D; padding-left:18px; font-weight:400; padding-bottom:3px">Restablecimiento de Contraseña </td>
                        </tr>
                    </tbody>
                </table>
                <div style="background-color: rgb(230, 230, 226) !important; color: rgb(0, 0, 0) !important; padding: 25px; text-align: center;" data-ogsc="rgb(31, 33, 45)" data-ogsb="rgb(255, 255, 255)">
                  <h3 style="text-align:center ; color:#3A7A31 ;-webkit-text-stroke-width: 0.2px;
                        -webkit-text-stroke-color:#E3F71D;">Hola, <strong>`+ usuario.Nombres + ' '+ usuario.ApellidoPaterno + ' '+ usuario.ApellidoMaterno + usuario.razonsocial + `</strong></h3>
                    <div style="margin-top:15px">Para restablecer la contraseña de tu cuenta de trámite documentario, hemos enviado un código de verificación. Utilízalo en el formulario de restablecimiento. Este código solo estará vigente por 5 minutos.</div>
                    <div style="margin-top:35px; margin-bottom:30px">
                       <h1 style="color: green; font-weight: bold; text-decoration: underline;">`+codigoAleatorio+`</h1>

                    </div>
                    <p>¿No solicitaste esto? ¡No hay problema! Puedes ignorar este mensaje sin preocupaciones.</p>     
                  
                  <div class="x_row" style="color: rgb(158, 163, 182) !important; font-size: 0.85em; border-top: 1px solid rgb(238, 238, 238); margin-top: 20px; padding-top: 6px; text-align: justify;" data-ogsc="rgb(116, 120, 138)">
                        <ul style="margin-bottom:0; padding-left:15px">
                            <li>Al acceder a este sistema, te comprometes a mantener un seguimiento de tus documentos enviados mediante la sección 'Mis Trámites'.</li>
                        </ul>
                    </div>
                </div>
            </div>
            
        <div style="text-align: center; font-size: 0.75em; color: rgb(175, 175, 175) !important; padding: 15px 25px 0px;" data-ogsc="rgb(137, 137, 137)">
        <img data-imagetype="External" src="https://munisayan.gob.pe/Rentas/Recursos/logo1.png" height="60" alt="Footer logo" style="margin-bottom:8px">
        <div>© 2024 - Derechos Reservados Municipalidad Distrital de Sayán Gestión 2023-2026. </div>
            </div>
        </div>`    
        
        });

        res.json({
            msg: 'Se registro su solicitud de cambio de contraseña',
            usuario: {
                id: usuario.id,
                Nombres: usuario.Nombres,
                ApellidoPaterno: usuario.ApellidoPaterno,
                ApellidoMaterno: usuario.ApellidoMaterno,
                documento: usuario.documento,
                email : usuario.email
            }
        });

    } catch (error) {
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
}
const generarCodigoAleatorio = () => {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 6; i++) {
        const indice = Math.floor(Math.random() * caracteres.length);
        codigo += caracteres.charAt(indice);
    }
    return codigo;
};
const putRestablecerPassword  = async( req = Request , res = Response ) => {
    const { body } = req;

    try {
        const { documento,codigo,Password} = body;
        const usuario = await Usuario.findOne({ where: { documento } });
        if (!usuario) {
            return res.status(404).json({
                msg: 'No existe un usuario con el documento ' + documento
            });
        }


        
        const fechaActual = new Date();
        fechaActual.setTime(fechaActual.getTime() - Math.abs(fechaActual.getTimezoneOffset() * 60000)); 
        
        const fechaCodigo = new Date(usuario.fechacodigo); 

        var saltRounds = bcrypt.genSaltSync(10);
        var hashedPassword = bcrypt.hashSync(Password, saltRounds);


        if (usuario.codigo !== codigo) {
            return res.status(400).json({
                msg: 'El código de verificación es inválido'
            });
        }
        if (fechaActual - fechaCodigo > 5 * 60 * 1000) {
            return res.status(400).json({
                msg: 'El código de verificación ha expirado, vuelva a enviar su solicitud'
            });
        }


        await usuario.update({           
            Password: hashedPassword,
            intentos: 0,
            estado:true,
        });

        res.json({
            msg: 'Se restablecio correctamente la contraseña',
            usuario: {
                id: usuario.id,
                Nombres: usuario.Nombres,
                ApellidoPaterno: usuario.ApellidoPaterno,
                ApellidoMaterno: usuario.ApellidoMaterno,
                documento: usuario.documento
            }
        });

    } catch (error) {
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
}
const getUsuarioIdEn = async( req = Request , res =  Response ) => {

    const { body } = req;

    const claveSecreta = 'Sistemas2024*';
  
    const decryptedId = CryptoJS.AES.decrypt(body.id, claveSecreta).toString(CryptoJS.enc.Utf8);



    const usuario = await Usuario.findByPk(decryptedId, {
            attributes: ['email','Nombres' ,'ApellidoPaterno', 'ApellidoMaterno', 'documento','celular','direccion','departamento','provincia','distrito','TipoDocumento']
    });
    if( usuario ) {
        res.json(usuario);
    } else {
        res.status(404).json({
            msg:` No existe un usuario con el id ${ body.id }`
        });
    }


}
const getUsuariosByIds = async (req = Request, res = Response) => {
    const idsParam = req.query.ids;

    if (!idsParam) {
        return res.status(400).json({
            msg: 'IDs query parameter is required'
        });
    }

    // Parsear los IDs de la cadena de consulta
    let ids;
    try {
        ids = idsParam.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));

        if (ids.length === 0) {
            throw new Error('IDs array is empty after parsing');
        }
    } catch (error) {
        return res.status(400).json({
            msg: 'IDs must be a non-empty array of valid numbers'
        });
    }
    try {
        const usuarios = await Usuario.findAll({
            attributes: [                
                'documento', 'celular',
                ['email', 'Correo'],
                [Sequelize.literal("CONCAT(Nombres, ' ', ApellidoPaterno, ' ', ApellidoMaterno)"), 'NombreCompleto'] ,                
                ['departamento', 'Departamento'],
                ['provincia', 'Provincia'],
                ['distrito', 'Distrito'],   
                ['direccion', 'Direccion'], 
                ['id', 'Id']        
            ],
            where: {
                documento: {
                    [Op.in]: ids
                }
            }
        });

        res.json( usuarios );
    } catch (error) {
        console.error(error);
        res.status(500).json({
            msg: 'An error occurred while fetching users'
        });
    }
}
const putUpdate  = async( req = Request , res = Response ) => {
    const { body } = req;

    try {
        const { id,celular,direccion,departamento,provincia,distrito,email} = body;
        await existeEmail2(id, email);
        const usuario = await Usuario.findOne({ where: { id } });
        if (!usuario) {
            return res.status(404).json({
                msg: 'No existe un usuario'
            });
        }
        await usuario.update({           
            celular,
            direccion,
            departamento,
            provincia,
            distrito,
            email
        });

        res.json({
            msg: 'Se realizo el cambio de sus datos'
        });

    } catch (error) {
        res.status(500).json({
            msg: error.message || 'Hable con el administrador'
        });
    }
}
module.exports = { 
    getUsuarios,getUsuario,postUsuario,putUsuario,deleteUsuario,loginDos,getUsuarioAct,putSolicitudRestablecerPassword,putRestablecerPassword,getUsuarioIdEn,getUsuariosByIds,putUpdate
}
