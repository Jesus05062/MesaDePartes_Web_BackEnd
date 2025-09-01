const express = require('express');
const { postTramiteDocumentarioArc,upload } = require('../controllers/c_TramiteDocumentarioArc');
const { check } = require('express-validator');
const { validarcampo } = require('../middlewares/validar_campos');
const multer = require('multer');

const router = express.Router();

router.post('/api/tdArc/', upload.single('archivo'), (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ msg: 'No se cargo el archivo' });
    }
    next();
}, postTramiteDocumentarioArc);

module.exports = router;