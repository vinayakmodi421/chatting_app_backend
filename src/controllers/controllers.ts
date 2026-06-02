import { Request , Response, NextFunction } from "express";
import { number } from "joi";
import moment from "moment";
import { Model, Op, where } from "sequelize";
// import { USE } from "sequelize/lib/index-hints";
// import { findUser } from "../services/services";
// import { where } from "sequelize";
const {userLogin,
    users,
    user_chats,
    chat_messages}  = require('../sequelize')

export const userLogins = async (req :Request , res : Response , next : NextFunction) => {
    try{
        const query = {...req.query}
        const data = await userLogin.findOne({
            where : {
                password : query.password,
                username : query.username,
            }
        })
        res.json({
            status : (data ? 200 : 300),
            message : (data ? "success" : "user not found"),
            data
        })
    }catch(error){
        return next(error);
    }
}

export const userDetail = async (req : Request , res: Response , next : NextFunction) => {
    try{
        const id = req.params.id;
        const data = await users.findOne({
            where : {
                user_id : id,
            }
            
        })
        res.json({
            status : (data ? 200 : 300),
            message : (data ? "success" : "user not found"),
            data
        })
    }catch(error){
        return next(error);
    }
}

export const userChat = async (req : Request , res : Response , next : NextFunction) => {
    try{
        const userId : any = req.params.user1
        // console.log(userId , "id")
        const data = await user_chats.findAll({
            where : {
                [Op.or] : [
                    {from_user_id : userId},
                    {to_user_id : userId},
                ]
            },
            order : [['createdAt','asc']],
            include : [
                {
                    model : users,
                    attributes : ['name', 'username','phone_no','user_id','status'],
                    as: "userChatFromUser"
                },
                {
                    model : users,
                    attributes : ['name', 'username','phone_no',"user_id",'status'],
                    as: "userChatToUser"
                },
            ]
        })

        // console.log(data);
        res.json({
            status : 200,
            message : "success",
            data,
        })
    }catch(error){
        return next(error);
    }
}

export const userMessage = async (req : Request , res : Response , next : NextFunction) => {
    try{
        const userId1 = req.params.user1//myID
        const userId2 = req.params.user2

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
        })
        data = data.map((d : any) => ({
            ...d.dataValues,
            createdAt: moment(d.createdAt).format('YYYY-MM-DD HH:mm:ss'),
            updatedAt: moment(d.updatedAt).format('YYYY-MM-DD HH:mm:ss')
        }))

        res.json({
            status : 200,
            message : "success",
            data,
        })
    }catch(error){
        return next(error)
    }
}

export const addFriend = async (req : Request , res : Response , next : NextFunction) => {
    try{
        const username = req.query.username;
        const id = req.params.id
        console.log(id , username)
        const data = await users.findOne({
            where : {
                username : username
            }
        })
        // console.log(data);
        let add = [];
        if(data){
            add = await user_chats.create({
                from_user_id : Number(id),
                to_user_id : data.user_id,
                from_user_count : 0,
                to_user_count : 0,
            })
        }
        res.json({
            status : (data ? 200 : 300),
            message : (data ? "success" : "user not found"),
            data , add
        })
    }catch(error){
        return next(error);
    }
}

export const addMsg = async (req : Request , res : Response , next : NextFunction ) => {
    try{
        const user1 = req.params.user1;
        const user2 = req.params.user2;
        const msg1 = req.query.msg;
        const msgObj ={
            from_user_id : user1,
            to_user_id : user2,
            msg : msg1,
            img : "",
            is_seen : 0,
        }
        // console.log({msgObj})
        const data = await chat_messages.create(msgObj);
        res.json({
            status : 200,
            message : "message sent",
            data
        })
    }catch(error){
        return next(error);
    }
}

export const addUser = async (req : Request , res : Response , next : NextFunction ) => {
    try{
        const data = req.body;
        console.log(data);
    }catch(error){
        return next(error);
    }
}

export const getSeenMsg = async (req : Request , res : Response , next : NextFunction ) => {
    
}

export const updateSeenMsg = async (req : Request , res : Response , next : NextFunction ) => {
    const query = req.query;
    let d : any = []
    if(query.type == "read"){
        if(query.userSide == "to"){
            await user_chats.update({
                to_msg_count : 0,
            },{
                where : {
                    id : query.seenId,
                }
            })
        }else{
            await user_chats.update({
                from_msg_count : 0,
            },{
                where : {
                    id : query.seenId,
                }
            })
        }
    }else{
        const data = await user_chats.findOne({
            where : {
                id : Number(query.chatId),
            }
        })
        const userChat = data.dataValues;
        // console.log(query , userChat)
        if(userChat.from_user_id == Number(query.myId)){
            d = await user_chats.update({
                from_msg_count : userChat.from_msg_count+1,
            },{
                where : {
                    id : Number(query.chatId),
                }
            })
        }else{
            d = await user_chats.update({
                to_msg_count : userChat.to_msg_count+1,
            },{
                where : {
                    id : Number(query.chatId),
                }
            })
        }
        // console.log(d)
        // console.log(data ,userChat)
    }
    res.json({
        status : 200,
        msg : "success",
        data : d,
    })
    console.log(query)
}

