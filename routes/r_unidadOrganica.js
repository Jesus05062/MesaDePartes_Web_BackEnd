const { Router } = require('express');
const { getUnidadOrganica } =require('../controllers/c_UnidadOrganica');



const router = Router();


router.get('/api/unidadorganica/', getUnidadOrganica );

module.exports= router;