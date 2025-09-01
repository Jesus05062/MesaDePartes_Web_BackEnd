
const { Request, Response } = require('express');
const RespuestaDetalles = require('../models/RespuestaDetalles');
const User = require('../models/usuario');
const path = require('path');
const { Op } = require('sequelize'); 
const nodemailer = require('nodemailer');

const multer = require('multer');
const fs = require('fs');
const { log } = require('console');
const uploadFolder = 'ArchivosTramite/';
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder);
}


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
//const upload = multer({ storage: storage }).array('archivo', 10);

const postRespuestaDetal = async (req = Request, res = Response) => {
    const archivo = req.file;
    const body = JSON.parse(req.body.body);
    const idsCabeceras = [];
    const respuestaRegex = /\S+/; 
    try {
        if (!archivo) {
            return res.status(400).json({
                Error: 'Se requiere un archivo adjunto.'
            });
        }
        for (const cab of body) {

            if (!respuestaRegex.test(cab.Respuesta)) {
                return res.status(400).json({
                    Error: 'El campo Respuesta no puede estar vacío y debe contener al menos un carácter.'
                });
            }

            // Buscar el detalle en la base de datos
            const existingDetalle = await RespuestaDetalles.findOne({
                where: { Id: cab.Id }
            });

            if (existingDetalle) {
                if (existingDetalle.Recibido) {
                    res.status(400).json({
                        Error: `La respuesta ya fue recibida y no puede ser actualizada.`
                    });
                    return;
                }

                // Verificar si el archivo ha cambiado
                const currentFilePath = path.join(uploadFolder, existingDetalle.NombreArchivo);

                if (fs.existsSync(currentFilePath) && archivo.originalname !== existingDetalle.NombreArchivo) {
                    // Eliminar archivo antiguo si es diferente
                    fs.unlinkSync(currentFilePath);
                }

                const newFilename = `Resp-${existingDetalle.Id}-${archivo.originalname}`;
                const newFilePath = path.join(uploadFolder, newFilename);

                // Actualizar datos
                await existingDetalle.update({
                    Respuesta: cab.Respuesta,
                    FechaRespuesta: new Date(),
                    Recibido: false,
                    NombreArchivo: newFilename,
                    urlAnexo: cab.urlAnexo,
                    TipoDocumento: cab.TipoDocumento,
                    Documento : cab.Documento
                });
                idsCabeceras.push(existingDetalle.Id);

                // Mover el archivo
                if (archivo) {
                    fs.renameSync(archivo.path, newFilePath);
                }
            } else {
                // Insertar nuevo registro sin NombreArchivo
                const newCab = await RespuestaDetalles.create({
                    IdCabecera: cab.IdCabecera,
                    IdDetalle: cab.IdDetalle,
                    Respuesta: cab.Respuesta,
                    FechaRespuesta: new Date(),
                    Recibido: false,
                    urlAnexo: cab.urlAnexo,
                    TipoDocumento: cab.TipoDocumento,
                    Documento : cab.Documento
                });

                const newFilename = `Resp-${newCab.id}-${archivo.originalname}`;
                const newFilePath = path.join(uploadFolder, newFilename);

                // Actualizar el registro con el nombre del archivo
                await newCab.update({
                    NombreArchivo: newFilename
                });

                idsCabeceras.push(newCab.id);

                // Mover el archivo
                if (archivo) {
                    fs.renameSync(archivo.path, newFilePath);
                }
            }
        }

        res.json({ msg: 'Proceso correcto', ids: idsCabeceras });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
};
const getListadoByresp = async( req = Request , res = Response ) => {

    try {
        const { Detalle, Cabecera } = req.query;

        if (!Detalle || !Cabecera) {
            return res.status(400).json({ message: 'No se enviaron los datos a buscar' });
        }

        const tramites = await RespuestaDetalles.findAll({
            where: { IdDetalle:Detalle, IdCabecera:Cabecera }
        });
        res.json(tramites);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
const getListadoByPorRecibir = async( req = Request , res = Response ) => {

    try {
        const tramites = await RespuestaDetalles.findAll({
            where: { Recibido:false }
        });
        res.json(tramites);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
const PutRecibidoResp = async( req = Request , res = Response ) => {
    const idsParam = req.query.ids;

    try {
        if (!idsParam) {
            return res.status(400).json({
                msg: 'Sin parametros'
            });
        }

        let ids;
        try {
            ids = idsParam.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));

            if (ids.length === 0) {
                throw new Error('error al parsear');
            }
        } catch (error) {
            return res.status(400).json({
                msg: 'error'
            });
        }

        const existingRecords = await RespuestaDetalles.findAll({
            where: {
                Id: {
                    [Op.in]: ids
                }
            }
        });

        if (existingRecords.length === 0) {
            return res.status(404).json({
                msg: 'No se encontraron expedientes con los IDs proporcionados'
            });
        }

        const [updatedCount] = await RespuestaDetalles.update(
            { Recibido: true },
            {
                where: {
                    Id: {
                        [Op.in]: ids
                    }
                }
            }
        );

        if (updatedCount === 0) {
            return res.status(404).json({
                msg: 'No se encontraron expedientes con los IDs proporcionados para actualizar'
            });
        }
        
        res.json({
            msg: 'Expediente actualizado correctamente',
            updatedCount
        });

    } catch (error) {
        console.error('Error al actualizar expedientes:', error);
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
}
module.exports = {
    postRespuestaDetal,upload,getListadoByresp,getListadoByPorRecibir,PutRecibidoResp
};
