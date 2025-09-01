const { Router } = require('express');
const { getDepartamento,getProvincia,getDistrito } =require('../controllers/c_Departamento');



const router = Router();


router.get('/api/departamento/',       getDepartamento );
router.get('/api/provincia/:id',    getProvincia );
router.get('/api/distrito/:id',    getDistrito );

module.exports= router;