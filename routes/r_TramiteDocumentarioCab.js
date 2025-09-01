const { Router } = require('express');
const { postTramiteDocumentarioCab,postTramiteDocumentarioCabs,upload,getArchivo,getListado,PutRecibidoCab,getListadoByIdUser, updateTramiteDocumentarioCabs,PutRecibidoExpCab,updateTramiteDocumentarioCabRec } = require('../controllers/c_TramiteDocumentarioCab');
const {check} = require('express-validator');
const {validarcampo} = require('../middlewares/validar_campos');

const router = Router();


router.post('/api/td/',  [
    check('TipoDocumento','no se especifico el tipo de documento').notEmpty(),
    check('Numero','no se especifico el documento').isLength({ min:6}),
    validarcampo
] ,  
postTramiteDocumentarioCab );  


router.post('/api/tds/',   upload.single('archivo') , (req, res, next) => {
    if (!req.file) {
       return res.status(400).json({ msg: 'No se cargo el archivo' });
   }
   next();
}
, postTramiteDocumentarioCabs );
router.get('/api/download/:filename',       getArchivo );
router.get('/api/TdListado/',       getListado );
router.get('/api/TdListadoByUser/:User', getListadoByIdUser);
router.put('/api/ExpRec',    PutRecibidoCab );
router.put('/api/RecExp',    PutRecibidoExpCab );
router.put('/api/ExpInsUpd',    updateTramiteDocumentarioCabs );
router.put('/api/ExpInsUpdRec', updateTramiteDocumentarioCabRec);
module.exports= router;