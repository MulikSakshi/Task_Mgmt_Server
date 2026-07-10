const {DataTypes} = require('sequelize')
const {sequelize} = require('../config/db')

const user = sequelize.define("User",{
    name:{
        type:DataTypes.STRING,
        allowNull:false
    },
    email:{
        type:DataTypes.STRING,
        allowNull:false
    },
    password:{
        type:DataTypes.STRING,
        allowNull:false
    },
    contactNumber:{
        type:DataTypes.STRING,
        allowNull:false
    },
    role:{
    type:DataTypes.STRING,
    allowNull:false,
    defaultValue:"user"
    },
    imgPath:{
        type:DataTypes.STRING,
        allowNull:true,
    }
})

module.exports = user