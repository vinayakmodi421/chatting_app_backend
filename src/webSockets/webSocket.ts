// const Webport = 4000;
// const webSocket = require('ws');
// const wss = new webSocket.Server({port : Webport});

import moment from "moment"
import { Op } from "sequelize"
let userdata : any = {}

const {userLogin,
    users,
    user_chats,
    chat_messages}  = require('../sequelize')

const addUser = (ws : any , query : any) => {
    // console.log(ws)
    // console.log("user added")
    userdata[query.newId] = ws
    // console.log({userdata})
}

const userMessageWs = async (userId :any , myId : any , ws : any) => {
    // userdata[myId] = ws
    try{
        const userId1 = userId
        const userId2 = myId
        let data = await chat_messages.findAll({
            where : {
                [Op.or] : [
                    {
                        [Op.and] : [
                            {from_user_id : userId1},
                            {to_user_id : userId2},
                        ]
                    },{
                        [Op.and] : [
                            {from_user_id : userId2},
                            {to_user_id : userId1},
                        ]
                    }
                    
                ]
            },
            order : [['createdAt','asc']],
            raw: true
        })
        data = data.map((d: any) => ({
            ...d,
            updatedAt: moment(d.updatedAt).format('YYYY-MM-DD HH:mm:ss'),
            createdAt: moment(d.createdAt).format('YYYY-MM-DD HH:mm:ss')
        })) 
        ws.send(JSON.stringify({
            type : "chat",
            data : data
        }))
    }
    catch(err){
        console.log("error" , err)
    }

    // console.log(data)
}

const addMsgWs = async (msg :any, ws : any) => {
    // console.log(msg)
    try{
        const msgObj ={
            from_user_id : msg.myId,
            to_user_id : msg.userId,
            msg : msg.msg,
            img : "",
            is_seen : 0,
            is_delievered : 0,
        }
        let data = await chat_messages.create(msgObj);
        let datacopy = data.dataValues
        console.log(datacopy)
        datacopy.updatedAt = moment(datacopy.updatedAt).format('YYYY-MM-DD HH:mm:ss')
        datacopy.createdAt = moment(datacopy.createdAt).format('YYYY-MM-DD HH:mm:ss')
        console.log(datacopy , msg.userId)
        if(userdata[`${msg.userId}`])
        {
            userdata[`${msg.userId}`].send(JSON.stringify({
                type : 'msg',
                data : datacopy
            }))
        }
    }
    catch(err){
        console.log("Error" , err)
    }
}

const delievery = async (msg : any) => {
    // console.log(msg)
    try{
        await chat_messages.update({
            is_delievered : 1,
        },{
            where : {
                from_user_id : msg.from,
                to_user_id : msg.to,
            }
        })
        if(userdata[`${msg.from}`]){
            userdata[`${msg.from}`].send(JSON.stringify({
                type : 'msg_update',
            }))
        }
    }
    catch(error) {
        console.log("error" , error)
    }
    // console.log("hii")
}

const seen = async (msg : any) => {
    try{
        console.log(msg , "seen")
        await chat_messages.update({
            is_seen : 1,
        },{
            where : {
                from_user_id : msg.from,
                to_user_id : msg.to,
            }
        })
        if(userdata[`${msg.from}`]){
            userdata[`${msg.from}`].send(JSON.stringify({
                type : 'msg_seen',
            }))
        }
    }
    catch(error) {
        console.log("error" , error)
    }
}




module.exports = {userMessageWs , addMsgWs , addUser , delievery , seen }