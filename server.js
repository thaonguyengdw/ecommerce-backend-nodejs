const app = require("./src/app");

//nested destructuring
// const {app:{port}}= require('./src/configs/config.mongodb')

const PORT = process.env.PORT || 3056

const sever = app.listen(PORT,()=>{
    console.log(`Ecommerce start with PORT : ${PORT}`)
})

// process.on('SIGINT',()=>{
//     sever.close( ()=> console.log(`Exit sever Express`))
//     // notifycation in here 
    
// })