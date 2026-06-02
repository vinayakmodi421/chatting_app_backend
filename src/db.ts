const {Sequelize} = require('sequelize')

const sequelize : any = new Sequelize(
    "chatting_app",
    "root",
    "root",
    {
        host : "localhost",
        dialect : "mysql",
        timezone: '+05:30'
    }
);

try{
    if (sequelize.sync()){
        console.log('database connected!!')
    }
}catch(error) {
    console.log('error : ' ,error)
}

module.exports = sequelize