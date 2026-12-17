import express from "express"
import cors from "cors"
import multer from "multer"
import { randomInt } from "crypto"


const app = express();

const corsOptions = {
    origin: ["http://localhost:5175"],
    methods: ["GET","POST","PATCH"]
}

app.use(express.json())

app.use(cors(corsOptions))

const port = process.env.PORT || 8080


const upload = multer({dest: "uploads/"})

const orders = []

const submitCodeLength = 3;
const shopId = "shop-test";

//"ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ";
const numbers = "23456789";

const hasLetter = new RegExp(`[${letters}]`)
const hasNumber = new RegExp(`[${numbers}]`)

function generateSubmitCode(){

    let submitCode 

    do{
        submitCode = ''

        for(let i = 0; i < submitCodeLength; i++ ){
            const characters = randomInt(2) === 0 ? letters : numbers

            submitCode += characters[randomInt(characters.length)]
        }
    }while (!hasLetter.test(submitCode) || !hasNumber.test(submitCode))

    return submitCode;
}

function generateUniqueSubmitCode(shopId){
    let uniqueSubmitCode

    do {
        uniqueSubmitCode = generateSubmitCode()
    }while(orders.some( order => order.shopId === shopId && order.uniqueSubmitCode === uniqueSubmitCode))
    
    return uniqueSubmitCode
}

app.post("/upload", upload.array("files"), (req, res) => {

    if(!req.files || req.files.length === 0){
        return res.status(400).json({error: "No files submitted"})
    }

    const order = {
        uniqueSubmitCode: generateUniqueSubmitCode(shopId),
        shopId: shopId,
        files: req.files.map(file => ({
            fileName: file.originalname,
            storedName: file.filename,
            mimeType: file.mimetype,
            size: file.size, 
            done: false
        })), 

        createdAt: new Date().toISOString(),
    }    

    orders.push(order)


    console.log(orders)

    res.json({
        orderFileCount: order.files.length,
        orderFilenames: order.files.map(file => file.fileName),
        uniqueSubmitCode: order.uniqueSubmitCode,
        shopId: order.shopId,
        createdAt: order.createdAt
    })
})

app.patch("/order/:submitCode/files/:storedName",(req,res) => {
    const {submitCode, storedName} = req.params
    const {fileDone} = req.body
    
    if(typeof fileDone !== "boolean"){
        return res.status(400).json({error: "fileDone must be a boolean"})
    }

    const selectedOrder = orders.find(order => order.shopId === shopId && order.uniqueSubmitCode === submitCode)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    const selectedFile = selectedOrder.files.find(file => file.storedName === storedName)
    if(!selectedFile) return res.status(404).json({error: "file not found"})

    selectedFile.done = fileDone

    res.json(selectedOrder)
})

app.patch("/order/:submitCode", (req,res) => {
    const {submitCode} = req.params
    const {orderDone} = req.body

    if(typeof orderDone !== "boolean"){
        return res.status(400).json({error: "orderDone must be a boolean"})
    }

    const selectedOrder = orders.find(order => order.shopId === shopId && order.uniqueSubmitCode === submitCode)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    selectedOrder.files.forEach((file) => {
        file.done = orderDone
    })

    res.json(selectedOrder)
})

app.get("/orders", (req,res) => {
    const shopOrders = orders.filter(order => order.shopId === shopId)
    res.json(shopOrders)
})

app.listen(port, () => {
    console.log(` server is running at port: ${port}`)
})