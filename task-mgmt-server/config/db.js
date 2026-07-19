    const {Sequelize} = require('sequelize')

    require('dotenv').config()

    const sequelize = new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
        host: process.env.DB_HOST,
        dialect:'mysql'
        }
    )

    async function connectDB(){
        try{
            await sequelize.authenticate()
            console.log("Database connected successfully...")

            await sequelize.sync({alter:true})
            console.log("Models synchronized successfully...")
        }catch(error){
            console.log("Database connection Error",error)
        }
    }

    connectDB()

    module.exports = {sequelize}