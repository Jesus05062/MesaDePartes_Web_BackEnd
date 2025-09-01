const { Request, Response } = require('express');
const TraDocArc = require('../models/TramiteDocumentarioArc');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { log } = require('console');
const { fileURLToPath } = require('url');
const { url } = require('inspector');

const uploadFolder = 'ArchivosTramite/';
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder);
}
//const upload = multer({ dest: uploadFolder });



const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadFolder);
    },
    filename: function (req, file, cb) {
        file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8')
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });





const postTramiteDocumentarioArc = async( req = Request , res = Response ) => {
   
    const { idcab } = req.body; 
    const archivo = req.file; 

    try {       
        const { filename } = archivo;
        
        //let Td = await TraDocArc.findOne({ IdCab: idcab });
        let Td = await TraDocArc.findOne({ where: { IdCab: idcab } });
        console.log(idcab);
        console.log(Td);
        if (Td) {
            Td.Archivo = filename;
            Td.NombreArchivo = archivo.originalname;
            await Td.save();
            res.json({
                msg: 'El archivo fue actualizado correctamente'
            });
        } else {
            Td = new TraDocArc({
                Archivo: filename,
                IdCab: idcab,
                NombreArchivo: archivo.originalname
            });
            await Td.save();
            res.json({
                msg: 'Se registró el archivo correctamente'
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
}

module.exports = { 
    postTramiteDocumentarioArc,
    upload
}