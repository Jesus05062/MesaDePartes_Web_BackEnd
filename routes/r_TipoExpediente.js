const { Router } = require('express');
const { getTipoExpediente } =require('../controllers/c_TipoExpediente');



const router = Router();


router.get('/api/tipoexpediente/', getTipoExpediente );

module.exports= router;