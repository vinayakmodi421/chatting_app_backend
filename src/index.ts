// import { number } from "joi"

import express , {Request , Response} from 'express';
import { parse, URL } from 'url';
import { WebSocketServer } from 'ws';
const {userMessageWs , addMsgWs , addUser , delievery , seen , call_user , startWebRTC} = require('./webSockets/webSocket')
const {clientStatus} = require('./webSockets/redis')
// import wss from './webSockets/webSocket';
const {sequelize} = require('./db')
const router = require('./routers/router')

//webSocket
const http = require("http")
const Webport = 4000;
const WebSocket = require('ws');
const { Server } = require("socket.io")
const app = express()
const server = http.createServer(app)

// SOCKET.IO
const io = new Server(server , {
  cors: {
    origin: "*",
  }
})
const onlineUsers = new Map<string, string>()


io.on("connection", (socket : any) => {
  console.log("Connected:", socket.id)
  /*
  USER REGISTER
  */
  socket.on("register", (userId: string) => {
    onlineUsers.set(userId, socket.id)
    console.log("Registered:", userId)
  })

  /*
  CALL USER
  */
  socket.on("call-user", ({ to, from, offer } : any) => {
    // console.log("call-user" , to , from)
    console.log("stage 2")
    const targetSocketId = onlineUsers.get(to)
    if (!targetSocketId) return
    // console.log("hello")
    io.to(targetSocketId).emit("incoming-call", {
      from,
      offer,
    })
  })

  /*
  ANSWER CALL
  */
  socket.on("answer-call", ({ to, answer } : any) => {

    console.log("answer-call" , "stage-7" , answer)
    const targetSocketId = onlineUsers.get(to)
    if (!targetSocketId) return
    io.to(targetSocketId).emit("call-accepted", {
      answer,
    })
  })

  /*
  ICE CANDIDATES
  */
  socket.on("ice-candidate", ({ to, candidate } : any) => {
    console.log("ice-candidate" , "final-stage" , to , candidate)
    const targetSocketId = onlineUsers.get(to)
    if (!targetSocketId) return
    console.log("print")
    io.to(targetSocketId).emit("ice-candidate", {
      candidate,
    })
  })

  /*
  END CALL
  */
  socket.on("end-call", ({ to } : any) => {
    console.log("end-call")
    const targetSocketId = onlineUsers.get(to)
    if (!targetSocketId) return
    io.to(targetSocketId).emit("call-ended")
  })

  /*
  DISCONNECT
  */
  socket.on("disconnect", () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId)
        break
      }
    }

    console.log("Disconnected:", socket.id)
  })
})

//WEBSOCKET
const wss = new WebSocketServer({port : Webport});

wss.on("connection" , (ws : any , req : any) => {
    console.log("client connected")
    const query = parse(req.url || "" , true ).query;
    // console.log(req.url , query)
    addUser(ws , query);
    ws.isAlive = true;
    ws.on('pong', () => {ws.isAlive = true;});

    ws.on("message" , (message : any) => {
        const msg = JSON.parse(message.toString());
        if(msg["type"] == "msg") {
            addMsgWs(msg , ws);
        }
        if(msg["type"] == 'status'){
            clientStatus(msg , wss , WebSocket , ws)
        }
        if(msg["type"] == "message_delievered"){
            delievery(msg);
        }
        if(msg["type"] == "message_read"){
            seen(msg);
        }

    })

    ws.on('close' , () => {
        console.log('connection closed');
    })

})

setInterval(() => {
    // console.log("checking1") 
    wss.clients.forEach((ws : any) => {
        // console.log("checking2") 
        if (!ws.isAlive) return ws.terminate();
        ws.isAlive = false;
        ws.ping(); // send ping
    });
}, 5000);



const cors = require('cors');
app.use(cors());
app.use(express.json())

const Port = 4005

app.use('/' , router);

app.use((error : any , req: Request ,res : Response , next : any) => {
    console.log("error ", error)
    res.json({
        status :   404,
        message : 'error occured',
        error,
    })
})

// const data = sequelize
server.listen(Port , () => {
    console.log(`running at server ${Port}`);
})

// module.exports = {wss}
