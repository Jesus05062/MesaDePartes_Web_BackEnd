const { Sequelize } =require('sequelize');


    const dbConexion = new Sequelize('munisay_Visitantes', 'munisay_admin', 'MUNI2024*', {
    host: '170.10.164.150', //'localhost',
    dialect: 'mysql',
    logging: false,
    timezone: '-05:00'
    });


module.exports=  dbConexion;