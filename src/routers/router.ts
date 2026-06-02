import { Request , Response, NextFunction } from "express";
import { addFriend, addMsg, addUser, getSeenMsg, updateSeenMsg, userChat, userDetail, userLogins, userMessage } from "../controllers/controllers";
import { validateAddFriend, validateAddMsg, validateAddUser, validateSeenMsg, validateUpdateSeen, validateUser, validateUserChat, validateUserLogin, validateUserMessage } from "../validators/validators";

const express  = require('express')
// const {validateUserLogin} = require('../validators/validators')
// const {userLogins} = require('../controllers/controllers')

const router = express.Router();

router.get('/user-login' , validateUserLogin , userLogins);

router.get('/user/:id' , validateUser , userDetail);

router.get('/user-chat/:user1' , validateUserChat , userChat);

router.get('/user-msg/:user1/:user2' , validateUserMessage , userMessage);

router.get('/add-friend/:id' , validateAddFriend , addFriend);

router.get('/add-msg/:user1/:user2' , validateAddMsg , addMsg);

router.post('/add-user' , validateAddUser ,addUser);

router.get('/seen-msg' , validateSeenMsg , getSeenMsg);

router.post('/seen-msg' , validateUpdateSeen , updateSeenMsg)

module.exports = router
