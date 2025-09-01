
const { Request, Response } = require('express');
const TramiteDocumentarioCab = require('../models/TramiteDocumentarioCab');
const TramiteDocumentarioDet = require('../models/TramiteDocumentarioDet');
const TramiteDocumentarioArc = require('../models/TramiteDocumentarioArc');
const UnidadOrganica = require('../models/UnidadOrganica');
const User = require('../models/usuario');
const path = require('path');
const { Op } = require('sequelize'); 
const nodemailer = require('nodemailer');
const postTramiteDocumentarioCab = async(req = Request, res = Response) => {
    const { body } = req;

    try {

        const newCab = await TramiteDocumentarioCab.create(body);

        if (body.detalle) {
            const detalles = body.detalle.map(det => ({
                ...det,
                IdCab: newCab.id
            }));
            await TramiteDocumentarioDet.bulkCreate(detalles);
        }

        if (body.archivo) {
            const archivos = body.archivo.map(arch => ({
                ...arch,
                IdCab: newCab.id
            }));
            await TramiteDocumentarioArc.bulkCreate(archivos);
        }

        res.json(newCab);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
};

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

const postTramiteDocumentarioCabs = async(req = Request, res = Response) => {
    const archivo = req.file; 
    const body = JSON.parse(req.body.body);
    const idsCabeceras = [];
    const errors = [];
    try {
        if (!archivo) {
            return res.status(400).json({
                Error: 'Se requiere un archivo adjunto.'
            });
        }
        const ext = path.extname(archivo.originalname).toLowerCase();
            if (ext !== '.pdf') {
                errors.push('Solo se permiten archivos en formato PDF.');

                try {
                    fs.unlinkSync(archivo.path);
                } catch (err) {
                    console.error("⚠ Error al eliminar archivo no permitido:", err);
                }
            }

        for (const cab of body) {
            
            
            if (!cab.TipoDocumento) errors.push('El campo Tipo de documento no puede estar vacio');
            if (!cab.Documento) errors.push('El campo documento no puede estar vacio');
            if (!cab.Folios) errors.push('El campo Folio no puede estar vacio');
            if (!cab.Asunto) errors.push('El campo Asunto no puede estar vacio');
            if (!cab.Unidades) errors.push('El campo Dependencia no puede estar vacío');
            
            const Und = await UnidadOrganica.findOne({
                attributes: ['Descripcion'], 
                where: { Descripcion: cab.Unidades }
            });
            if (!Und) {
                errors.push('El campo Dependencia no puede estar vacío');
            }

            if (errors.length > 0) {
                return res.status(400).json({ errors });
            }
            


            
            const newCab = await TramiteDocumentarioCab.create({
                TipoDocumento: cab.TipoDocumento,
                Documento: cab.Documento,
                Folios: cab.Folios,
                Fecha: cab.Fecha,
                Departamento: cab.Departamento,
                Provincia: cab.Provincia,
                Distrito: cab.Distrito,
                Direccion: cab.Direccion,
                Telefono: cab.Telefono,
                CorreoElectronico: cab.CorreoElectronico,
                Asunto: cab.Asunto,
                Unidades: cab.Unidades,
                Estado: cab.Estado,
                EstadoTramite: cab.EstadoTramite,
                DocumentoFirmante : cab.DocumentoFirmante,
                NombreFirmante : cab.NombreFirmante,
                CargoFirmante : cab.CargoFirmante,
                urlAnexo :cab.urlAnexo,
                IdUsuario : cab.IdUsuario
            });

            idsCabeceras.push(newCab.id);

            if (archivo) {
                const ext = path.extname(archivo.originalname);
                const newFilename = `${newCab.id}-${archivo.originalname}`;
                const newFilePath = path.join(uploadFolder, newFilename);

                fs.renameSync(archivo.path, newFilePath);
            }
            if (cab.detalle && Array.isArray(cab.detalle)) {
                const detalles = cab.detalle.map(det => ({
                    ...det,
                    IdCab: newCab.id
                }));
                await TramiteDocumentarioDet.bulkCreate(detalles);
            }

            if (cab.archivo && Array.isArray(cab.archivo)) {
                const archivos = cab.archivo.map(arch => ({
                    ...arch,
                    IdCab: newCab.id,
                    NombreArchivo : `${newCab.id}-${archivo.originalname}`
                }));
                await TramiteDocumentarioArc.bulkCreate(archivos);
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

const getArchivo = async( req = Request , res = Response ) => {

    const filename = req.params.filename;
    const filePath = path.join(__dirname, '..', 'ArchivosTramite', filename);

    res.download(filePath, filename, (err) => {
        if (err) {
            console.error(err);
            res.status(500).json({
                msg: 'Error al descargar el archivo'
            });
        }
    });
}
const getListado = async( req = Request , res = Response ) => {

    try {
        const tramites = await TramiteDocumentarioCab.findAll({
            where: { Recibido: false }, 
            include: [
                { model: TramiteDocumentarioDet, as: 'detalle' },
                { model: TramiteDocumentarioArc, as: 'archivo' }
            ]
        });

        const tramitesConArchivos = tramites.map(tramite => {
            const archivos = tramite.archivo.map(archivo => ({
                ...archivo.toJSON(),
                url: `https://munisayan.gob.pe/tramite/api/download/${archivo.NombreArchivo}` 
            }));
            return {
                ...tramite.toJSON(),
                archivo: archivos
            };
        });
        res.json(tramitesConArchivos);
        //res.json(tramites);
    }  catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
}
const PutRecibidoCab = async( req = Request , res = Response ) => {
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

        const existingRecords = await TramiteDocumentarioCab.findAll({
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

        const [updatedCount] = await TramiteDocumentarioCab.update(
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

        const updatedRecords = await TramiteDocumentarioCab.findAll({
            where: {
                Id: {
                    [Op.in]: ids
                },
                Recibido: true
            }
        });

        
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
const updateTramiteDocumentarioCabs = async (req = Request, res = Response) => {
    const { body } = req;
    try {
        const result = [];
        
        for (const cab of body) {
            let existingCab = await TramiteDocumentarioCab.findByPk(cab.Id);
            let cabeceraId, idEscCab, detalles = [];
            if (existingCab) {
                await existingCab.update({
                    EstadoTramite: cab.EstadoTramite,
                    IdEscCab: cab.IdEscCab,
                    FechaModificacion: cab.FechaModificacion,
                    Expediente: cab.Expediente,
                    IdUsuario: cab.IdUsuario,
                    Observacion:cab.Observacion
                });
                cabeceraId = existingCab.id;
                idEscCab = existingCab.IdEscCab;
            } else {
                existingCab = await TramiteDocumentarioCab.create({
                    EstadoTramite: cab.EstadoTramite,
                    IdEscCab: cab.IdEscCab,
                    FechaModificacion: cab.FechaModificacion,
                    Expediente: cab.Expediente,
                    TipoDocumento : cab.TipoDocumento,
                    Documento :cab.Documento,
                    Folios : cab.Folios,
                    Fecha : cab.Fecha,
                    Estado : cab.Estado,
                    Recibido : cab.Recibido,
                    Asunto : cab.Asunto,
                    Unidades : cab.Unidades,
                    IdUsuario : cab.IdUsuario,
                    Observacion:cab.Observacion
                });
                cabeceraId = existingCab.id;
                idEscCab = existingCab.IdEscCab;
            }
            //if (cab.Detalle && Array.isArray(cab.Detalle)) {
            //    for (const detalle of cab.Detalle) {
            //        if (detalle.IdCab) {
            //            await TramiteDocumentarioDet.update(detalle, { where: { IdEscDet: detalle.IdEscDet } });
            //            detalles.push({ Id: detalle.Id, IdEscDet: detalle.IdEscDet });
            //       } else {
            //            const newDetalle = await TramiteDocumentarioDet.create({ ...detalle, IdCab: existingCab.id });
            //            detalles.push({ Id: newDetalle.id, IdEscDet: newDetalle.IdEscDet });
            //        }
            //    }
            //}
            
            if (cab.Detalle && Array.isArray(cab.Detalle)) {
                for (const detalle of cab.Detalle) {
                    let existingDetalle = await TramiteDocumentarioDet.findOne({
                        where: { IdEscDet: detalle.IdEscDet, IdCab: cabeceraId }
                    });

                    if (existingDetalle) {
                        await existingDetalle.update(detalle);
                        detalles.push({ Id: existingDetalle.id, IdEscDet: existingDetalle.IdEscDet });
                    } else {
                        const newDetalle = await TramiteDocumentarioDet.create({ ...detalle, IdCab: cabeceraId });
                        detalles.push({ Id: newDetalle.id, IdEscDet: newDetalle.IdEscDet });
                    }
                }
            }

            result.push({ Id: cabeceraId, IdEscCab: idEscCab, Detalle: detalles });
        }
        res.json({
            msg: 'Proceso correcto',
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: 'Hable con el administrador' });
    }
}
const updateTramiteDocumentarioCabRec = async (req = Request, res = Response) => {
    const { body } = req;
    try {
        const result = [];
        let existingCab;
        for (const cab of body) {
            existingCab = await TramiteDocumentarioCab.findByPk(cab.Id);
            let cabeceraId, idEscCab, detalles = [];
            if (existingCab) {
                await existingCab.update({
                    EstadoTramite: cab.EstadoTramite,
                    IdEscCab: cab.IdEscCab,
                    FechaModificacion: cab.FechaModificacion,
                    Expediente: cab.Expediente,
                    IdUsuario: cab.IdUsuario,
                    Recibido: true,
                    Observacion:cab.Observacion
                });
                cabeceraId = existingCab.id;
                idEscCab = existingCab.IdEscCab;
            } else {
                existingCab = await TramiteDocumentarioCab.create({
                    EstadoTramite: cab.EstadoTramite,
                    IdEscCab: cab.IdEscCab,
                    FechaModificacion: cab.FechaModificacion,
                    Expediente: cab.Expediente,
                    TipoDocumento : cab.TipoDocumento,
                    Documento :cab.Documento,
                    Folios : cab.Folios,
                    Fecha : cab.Fecha,
                    Estado : cab.Estado,
                    Recibido: true,
                    Asunto : cab.Asunto,
                    Unidades : cab.Unidades,
                    IdUsuario : cab.IdUsuario,
                    Observacion:cab.Observacion
                });
                cabeceraId = existingCab.id;
                idEscCab = existingCab.IdEscCab;
            }
            if (cab.Detalle && Array.isArray(cab.Detalle)) {
                for (const detalle of cab.Detalle) {
                    let existingDetalle = await TramiteDocumentarioDet.findOne({
                        where: { IdEscDet: detalle.IdEscDet, IdCab: cabeceraId }
                    });

                    if (existingDetalle) {
                        await existingDetalle.update(detalle);
                        detalles.push({ Id: existingDetalle.id, IdEscDet: existingDetalle.IdEscDet });
                    } else {
                        const newDetalle = await TramiteDocumentarioDet.create({ ...detalle, IdCab: cabeceraId });
                        detalles.push({ Id: newDetalle.id, IdEscDet: newDetalle.IdEscDet });
                    }
                }
            }

            result.push({ Id: cabeceraId, IdEscCab: idEscCab, Detalle: detalles });
        }

        const user = await User.findOne({ where: { documento: existingCab.IdUsuario } }); 
        let htmlContent;
        if (existingCab.EstadoTramite === 'Recibido') {
            htmlContent = `
                <div style="font-family: Arial, serif, EmojiFont; justify-content: center; text-align: center; padding: 20px; background-color: rgb(255, 255, 255) !important;" data-ogsb="rgb(240, 240, 240)">
                    <div style="box-shadow:0px 2px 4px rgba(126,142,177,0.12); border-radius:10px; background-color:#3A7A31; padding:20px 0 0 0; width:100%">
                        <table cellpadding="0" cellspacing="0" style="width:100%; border:0; margin-bottom:15px">
                            <tbody>
                                <tr>
                                    <td style="font-size:16px; text-align:left; color:#E3F71D; padding-left:18px; font-weight:400; padding-bottom:3px">Notificación de Documento</td>
                                </tr>
                            </tbody>
                        </table>
                        <div style="background-color: rgb(230, 230, 226) !important; color: rgb(0, 0, 0) !important; padding: 25px; text-align: center;" data-ogsc="rgb(31, 33, 45)" data-ogsb="rgb(255, 255, 255)">
                            <h3 style="text-align:center ; color:#3A7A31 ;-webkit-text-stroke-width: 0.2px; -webkit-text-stroke-color:#E3F71D;">
                                Hola, <strong>${user.Nombres} ${user.ApellidoPaterno} ${user.ApellidoMaterno} ${user.razonsocial}</strong>
                            </h3>
                            <div style="margin-top:15px">Nos complace informarte que hemos recibido tu documento con el expediente <strong>${existingCab.Expediente}</strong>.</div>
                            <div style="margin-top:35px; margin-bottom:30px">
                                <h1 style="color: green; font-weight: bold;">Documento Recibido</h1>
                            </div>
                            <p>Si tienes alguna pregunta o necesitas más información, por favor no dudes en contactarnos.</p>
                            <p>¿No enviaste este documento? Por favor, ignora este mensaje.</p>
                            <div class="x_row" style="color: rgb(158, 163, 182) !important; font-size: 0.85em; border-top: 1px solid rgb(238, 238, 238); margin-top: 20px; padding-top: 6px; text-align: justify;" data-ogsc="rgb(116, 120, 138)">
                                <ul style="margin-bottom:0; padding-left:15px">
                                    <li>Por favor, mantén un seguimiento de tus documentos enviados mediante la sección 'Mis Trámites'.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div style="text-align: center; font-size: 0.75em; color: rgb(175, 175, 175) !important; padding: 15px 25px 0px;" data-ogsc="rgb(137, 137, 137)">
                        <img data-imagetype="External" src="https://munisayan.gob.pe/Rentas/Recursos/logo1.png" height="60" alt="Footer logo" style="margin-bottom:8px">
                        <div>© 2024 - Derechos Reservados Municipalidad Distrital de Sayán Gestión 2023-2026.</div>
                    </div>
                </div>
            `;
        } else {
            htmlContent = `
            <div style="font-family: Arial, serif, EmojiFont; justify-content: center; text-align: center; padding: 20px; background-color: rgb(255, 255, 255) !important;" data-ogsb="rgb(240, 240, 240)">
                    <div style="box-shadow:0px 2px 4px rgba(126,142,177,0.12); border-radius:10px; background-color:#3A7A31; padding:20px 0 0 0; width:100%">
                        <table cellpadding="0" cellspacing="0" style="width:100%; border:0; margin-bottom:15px">
                            <tbody>
                                <tr>
                                    <td style="font-size:16px; text-align:left; color:#E3F71D; padding-left:18px; font-weight:400; padding-bottom:3px">Notificación de Documento</td>
                                </tr>
                            </tbody>
                        </table>
                        <div style="background-color: rgb(230, 230, 226) !important; color: rgb(0, 0, 0) !important; padding: 25px; text-align: center;" data-ogsc="rgb(31, 33, 45)" data-ogsb="rgb(255, 255, 255)">
                            <h3 style="text-align:center ; color:#3A7A31 ;-webkit-text-stroke-width: 0.2px; -webkit-text-stroke-color:#E3F71D;">
                                Hola, <strong>${user.Nombres} ${user.ApellidoPaterno} ${user.ApellidoMaterno} ${user.razonsocial}</strong>
                            </h3>
                            <div style="margin-top:15px">Lamentamos informarte que tu documento con el expediente <strong>${existingCab.Expediente}</strong> ha sido rechazado.</div>
                            <div style="margin-top:35px; margin-bottom:30px">
                                <h1 style="color: red; font-weight: bold;">Documento Rechazado</h1>
                            </div>
                            <p><strong>Observación:</strong> ${existingCab.Observacion}</p>
                            <p>Si tienes alguna pregunta o necesitas más información, por favor no dudes en contactarnos.</p>
                            <p>¿No enviaste este documento? Por favor, ignora este mensaje.</p>
                            <div class="x_row" style="color: rgb(158, 163, 182) !important; font-size: 0.85em; border-top: 1px solid rgb(238, 238, 238); margin-top: 20px; padding-top: 6px; text-align: justify;" data-ogsc="rgb(116, 120, 138)">
                                <ul style="margin-bottom:0; padding-left:15px">
                                    <li>Por favor, mantén un seguimiento de tus documentos enviados mediante la sección 'Mis Trámites'.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div style="text-align: center; font-size: 0.75em; color: rgb(175, 175, 175) !important; padding: 15px 25px 0px;" data-ogsc="rgb(137, 137, 137)">
                        <img data-imagetype="External" src="https://munisayan.gob.pe/Rentas/Recursos/logo1.png" height="60" alt="Footer logo" style="margin-bottom:8px">
                        <div>© 2024 - Derechos Reservados Municipalidad Distrital de Sayán Gestión 2023-2026.</div>
                    </div>
                </div>
                       `;
            }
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
            to: user.email,
            cc: 'helpdesk@munisayan.gob.pe',
            subject: 'Recepcion de documento',
            html: htmlContent
        
        });

        res.json({
            msg: 'Proceso correcto',
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: 'Hable con el administrador' });
    }
}
const getListadoByIdUser = async( req = Request , res = Response ) => {

    try {
        const IdUser = req.params.User;

        if (!IdUser) {
            return res.status(400).json({ message: 'El IdUser es requerido en la ruta de la solicitud' });
        }

        const tramites = await TramiteDocumentarioCab.findAll({
            where: { IdUsuario: IdUser }, 
            include: [
                { model: TramiteDocumentarioDet, as: 'detalle' },
                { model: TramiteDocumentarioArc, as: 'archivo' }
            ]
        });

        const tramitesConArchivos = tramites.map(tramite => {
            const archivos = tramite.archivo.map(archivo => ({
                ...archivo.toJSON(),
                url: `https://munisayan.gob.pe/tramite/api/download/${archivo.NombreArchivo}` 
            }));
            return {
                ...tramite.toJSON(),
                archivo: archivos
            };
        });
        res.json(tramitesConArchivos);
    }  catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
}
const PutRecibidoExpCab = async (req = Request, res = Response) => {
    try {
        const expedientes = req.body;

        if (!expedientes || !Array.isArray(expedientes) || expedientes.length === 0) {
            return res.status(400).json({
                msg: 'Expedientes no proporcionados o mal formateados'
            });
        }

        const ids = expedientes.map(item => item.id).filter(id => !isNaN(id));

        if (ids.length === 0) {
            return res.status(400).json({
                msg: 'No se encontraron IDs válidos en los expedientes proporcionados'
            });
        }

        const existingRecords = await TramiteDocumentarioCab.findAll({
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

        const updates = expedientes.map(({ id, expediente }) => {
            return TramiteDocumentarioCab.update(
                { Recibido: true, Expediente: expediente },
                {
                    where: {
                        Id: id
                    }
                }
            );
        });

        const results = await Promise.all(updates);

        const updatedCount = results.reduce((acc, [count]) => acc + count, 0);

        if (updatedCount === 0) {
            return res.status(404).json({
                msg: 'No se encontraron expedientes con los IDs proporcionados para actualizar'
            });
        }

        const updatedRecords = await TramiteDocumentarioCab.findAll({
            where: {
                Id: {
                    [Op.in]: ids
                },
                Recibido: true
            }
        });

        res.json({
            msg: 'Expediente actualizado correctamente',
            updatedCount,
            updatedRecords
        });

    } catch (error) {
        console.error('Error al actualizar expedientes:', error);
        res.status(500).json({
            msg: 'Hable con el administrador'
        });
    }
};
module.exports = {
    postTramiteDocumentarioCab,postTramiteDocumentarioCabs,upload,getArchivo,getListado,PutRecibidoCab,updateTramiteDocumentarioCabs,getListadoByIdUser,PutRecibidoExpCab,updateTramiteDocumentarioCabRec
};
