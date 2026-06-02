// import { string } from "../node_modules/joi/lib/index";
// import { DataTypes } from "../node_modules/sequelize/types/index";
const {DataTypes} = require('sequelize')
// import sequelize from "./db";
const sequelize = require('./db')

// console.log(sequelize)
const userLogin = sequelize.define('user_login',{
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        autoIncrement : true,
    },
    user_id : {
        type : DataTypes.INTEGER,
    },
    username : {
        type : DataTypes.STRING,
    },
    password : {
        type : DataTypes.STRING,
    },
    isDeactivated : {
        type : DataTypes.TINYINT,
    }
})

const users = sequelize.define('user' , {
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        autoIncrement : true,
    },
    user_id : {
        type : DataTypes.INTEGER,
    },
    username : {
        type : DataTypes.STRING,
    },
    address : {
        type : DataTypes.STRING,
    },
    phone_no : {
        type : DataTypes.STRING,
    },
    age : {
        type : DataTypes.INTEGER,
    },
    name : {
        type : DataTypes.STRING,
    },
    is_deactivated : {
        type : DataTypes.TINYINT,
    },
    status : {
        type : DataTypes.INTEGER,
    }
})

const user_chats = sequelize.define('user_chats',{
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        autoIncrement : true,
    },
    from_user_id : {
        type : DataTypes.INTEGER,
    },
    to_user_id : {
        type : DataTypes.INTEGER,
    },
    from_msg_count : {
        type : DataTypes.INTEGER,
    },
    to_msg_count : {
        type : DataTypes.INTEGER,
    },
})

const chat_messages = sequelize.define('messages' ,{
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        autoIncrement : true,
    },
    from_user_id : {
        type : DataTypes.INTEGER,
    },
    to_user_id : {
        type : DataTypes.INTEGER,
    },
    msg : {
        type : DataTypes.STRING,
    },
    img : {
        type : DataTypes.STRING,
    },
    is_seen : {
        type : DataTypes.INTEGER,
    },
    is_delievered :{
        type : DataTypes.INTEGER,
    }
})

user_chats.hasOne(users,{
    foreignKey : "user_id",
    sourceKey : "from_user_id",
    as: "userChatFromUser"
})

user_chats.hasOne(users,{
    foreignKey : "user_id",
    sourceKey : "to_user_id",
    as: "userChatToUser"
})

// users.belongsTo(user_chats,{
//     foreignKey : "user_id",
//     sourceKey : "from_user_id"
// })

// user_chats.hasMany(chat_messages);
// chat_messages.belongsTo(user_chats)

module.exports = {
    userLogin,
    users,
    user_chats,
    chat_messages,
}


