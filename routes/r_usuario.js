const { Router } = require('express');
const { getUsuarios,getUsuario,  postUsuario, putUsuario, deleteUsuario, loginDos, getUsuarioAct, putSolicitudRestablecerPassword,putRestablecerPassword,putUpdate, 
    getUsuarioIdEn,getUsuariosByIds } =require('../controllers/c_usuario');
const { check } = require('express-validator');

const {existeEmail} = require('../helpers/db_validator');
const { validarcampo } = require('../middlewares/validar_campos');


const router = Router();


router.get('/api/user/',       getUsuarios );
router.get('/api/user/encrip',    getUsuarioIdEn );
router.get('/api/user/:id',    getUsuario );
router.post('/api/user/', [
    check('email', 'El dominio de correo no es valido').isEmail(),
    check('email').custom( existeEmail ),
    check('documento','El campo documento no puede estar vacio').notEmpty(),
    check('documento').isLength({ min: 8, max: 11 }).withMessage('El documento no cuenta con los digitos necesarios'),
    check('documento','El campo documento solo admite numeros').isNumeric(),
    //check('Nombres','El campo nombres no puede estar vacio').notEmpty(),
    //check('ApellidoPaterno','El campo apellido paterno no puede estar vacio').notEmpty(),
    //check('ApellidoMaterno','El campo apellido materno no puede estar vacio').notEmpty(),
    check('sexo','El campo sexo no puede estar vacio').notEmpty(),
    check('TipoDocumento','El campo tipo documento no puede estar vacio').notEmpty(),
    check('celular','El campo celular no puede estar vacio').notEmpty(),
    validarcampo
],     postUsuario );
router.put('/api/user/activacion/', 
[
    check('Password').isLength({ min: 8 }).withMessage('La contraseña tiene pocos caracteres , minimo 8 caracteres')
                     .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*#?&])[A-Za-z\d$@$!%*#?&]{8,}$/)
                     .withMessage((value, { req }) => {
                        let mensaje = 'La contraseña debe contener';
                        if (!/(?=.*[a-z])/.test(value)) mensaje += ' al menos una letra minúscula';
                        if (!/(?=.*[A-Z])/.test(value)) mensaje += ', al menos una letra mayúscula';
                        if (!/(?=.*\d)/.test(value)) mensaje += ', al menos un número';
                        if (!/(?=.*[$@$!%*#?&])/.test(value)) mensaje += ', al menos un símbolo ($@$!%*#?&)';
                        mensaje += '.';
                        return mensaje;
                     }),
    check('Password','El campo contraseña no puede estar vacio').notEmpty(),
    check('nacimiento','El campo fecha de nacimiento no puede estar vacio').notEmpty(),
    check('direccion','El campo direccion no puede estar vacio').notEmpty(),
    check('departamento','El campo departamento no puede estar vacio').notEmpty(),
    check('provincia','El campo provincia no puede estar vacio').notEmpty(),
    check('distrito','El campo distrito no puede estar vacio').notEmpty(),
    validarcampo
], 
putUsuario );
router.patch('/api/user/solResPas/', 
[
    check('documento','El campo documento no puede estar vacio').notEmpty(),
    validarcampo
], 
putSolicitudRestablecerPassword );
router.patch('/api/user/ResPas/', 
[
    check('Password').isLength({ min: 8 }).withMessage('La contraseña tiene pocos caracteres , minimo 8 caracteres')
                     .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*#?&])[A-Za-z\d$@$!%*#?&]{8,}$/)
                     .withMessage((value, { req }) => {
                        let mensaje = 'La contraseña debe contener';
                        if (!/(?=.*[a-z])/.test(value)) mensaje += ' al menos una letra minúscula';
                        if (!/(?=.*[A-Z])/.test(value)) mensaje += ', al menos una letra mayúscula';
                        if (!/(?=.*\d)/.test(value)) mensaje += ', al menos un número';
                        if (!/(?=.*[$@$!%*#?&])/.test(value)) mensaje += ', al menos un símbolo ($@$!%*#?&)';
                        mensaje += '.';
                        return mensaje;
                     }),
    check('Password','El campo contraseña no puede estar vacio').notEmpty(),
    check('codigo','El campo codigo no puede estar vacio').notEmpty(),
    validarcampo
], 
putRestablecerPassword );
router.delete('/api/user/:id', deleteUsuario );
router.post('/api/user/auth', loginDos );
router.post('/api/user/activo/act',    getUsuarioAct );

router.get('/api/users/',    getUsuariosByIds );
router.put('/api/user/Update/', 
    [
        check('email', 'El dominio de correo no es valido').isEmail(),
        check('direccion','El campo direccion no puede estar vacio').notEmpty(),
        check('departamento','El campo departamento no puede estar vacio').notEmpty(),
        check('provincia','El campo provincia no puede estar vacio').notEmpty(),
        check('distrito','El campo distrito no puede estar vacio').notEmpty(),
        check('celular','El campo celular no puede estar vacio').notEmpty(),
        validarcampo
    ], 
    putUpdate );
module.exports= router;