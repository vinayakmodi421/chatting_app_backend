import { createClient } from "redis"
import cron from "node-cron"
import { promises } from "dns"
const {users,}  = require('../sequelize')
// import {wss} from "../index"
const client = createClient({
    url: 'redis://127.0.0.1:6379'
})

const clientConnect = async () => {
    client.on('error' , (err) => console.log('redis err' , err));
    await client.connect();
    console.log("connected to redis")
}
clientConnect()

const clientStatus = async (msg : any , wss: any , WebSocket : any , ws : any) => {
    wss.clients.forEach((client : any) => {
        if(client != ws && client.readyState === WebSocket.OPEN){
            client.send(JSON.stringify({
                ...msg,
                type : "status",
            }))
        }
    })

    await client.set(String(msg.myid) , msg.statusType)
    // console.log(msg.myid , msg.statusType)
}

cron.schedule("*/5 * * * *" ,async () =>{//every minute
    // console.log(2 , "update")
    const keys = await client.keys("*");
    const values = [];
    for(let k of keys){
        // console.log(await client.get(String(k)) , k)
        values.push(
            users.update({
                status : await client.get(String(k))
            },{
                where : {
                    user_id : k
                }
            })
        )
    }
    Promise.all(values)
    .then(results => {console.log("Results :",results)})
    .catch(error => {console.log("error : ",error)});
})

module.exports = {clientStatus}