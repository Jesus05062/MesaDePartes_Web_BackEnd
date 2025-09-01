const { Router } = require('express');
const { upload,postRespuestaDetal,getListadoByresp,getListadoByPorRecibir,PutRecibidoResp } = require('../controllers/c_RespuestaDetalles');
const {check} = require('express-validator');
const {validarcampo} = require('../middlewares/validar_campos');

const router = Router();

router.post('/api/Resp/',   upload.single('archivo') , (req, res, next) => {
    if (!req.file) {
       return res.status(400).json({ msg: 'No se cargo el archivo' });
   }
   next();
}, postRespuestaDetal );
router.get('/api/TdListadoResp', getListadoByresp);
router.get('/api/TdListadoXR', getListadoByPorRecibir);
router.put('/api/RespRecibido',    PutRecibidoResp );
module.exports= router;