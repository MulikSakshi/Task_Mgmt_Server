const express = require('express')
const cors = require('cors')
const path = require('path')
const {connectDB} = require('./config/db')
require('dotenv').config()
const taskRouter = require('./routes/TaskRoute')
const userRouter = require('./routes/UserRoute')
const assignTaskRouter = require('./routes/assignTaskRouter')

const app = express()

const port = process.env.PORT || 5004

app.use(express.json())
app.use(cors({
    origin: [
        "http://localhost:5173"
       
    ],
    credentials: true
}));


app.get('/',(req,res)=>{
    res.send("Our Server")
})

app.use('/task', taskRouter)
app.use('/user',userRouter)
app.use('/assign-task', assignTaskRouter)

// app.use('/uploads',express.static('uploads'))

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.listen(port , ()=>{
    console.log(`Example App Listening on port ${port}`)
})
