import express from "express"
import cors from "cors"
import multer from "multer"
import path from "path"
import { randomInt } from "crypto"
import { saveOrder, getAllOrders, getOrder, codeExists, getShopOrders } from "./storage.js"



const app = express();

const corsOptions = {
    origin: ["http://localhost:5175"],
    methods: ["GET","POST","PATCH"]
}

app.use(express.json())

app.use(cors(corsOptions))

const port = process.env.PORT || 8080

const MAX_FILES = 10
const MAX_FILE_SIZE_MB = 500

const upload = multer({
    dest: "uploads/",
    limits: {
        maxFiles: MAX_FILES,
        maxFileSize: MAX_FILE_SIZE_MB * 1024 * 1024
    }
})
const uploadsDir = path.resolve("uploads")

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
    }while(codeExists(shopId, uniqueSubmitCode))
    
    return uniqueSubmitCode
}

app.post("/upload", upload.array("files"), (req, res) => {

    if(!req.files || req.files.length === 0){
        return res.status(400).json({error: "No files submitted"})
    }

    const order = {
        shopId: shopId,
        orderId: crypto.randomUUID(),
        uniqueSubmitCode: generateUniqueSubmitCode(shopId),
        files: req.files.map(file => ({
            fileName: file.originalname,
            storedName: file.filename,
            mimeType: file.mimetype,
            size: file.size, 
            done: false
        })), 

        createdAt: new Date().toISOString(),
    }    

    saveOrder(order)

    res.json({
        orderFileCount: order.files.length,
        orderFilenames: order.files.map(file => file.fileName),
        uniqueSubmitCode: order.uniqueSubmitCode,
        shopId: order.shopId,
        createdAt: order.createdAt
    })
})

app.patch("/fileCheckDone/:orderId/files/:storedName",(req,res) => {
    const {orderId, storedName} = req.params
    const {fileDone} = req.body
    
    if(typeof fileDone !== "boolean"){
        return res.status(400).json({error: "fileDone must be a boolean"})
    }

    const selectedOrder = getOrder(shopId, orderId)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    const selectedFile = selectedOrder.files.find(file => file.storedName === storedName)
    if(!selectedFile) return res.status(404).json({error: "file not found"})

    selectedFile.done = fileDone

    res.json(selectedOrder)
})

app.get("/printFile/:orderId/files/:storedName",(req,res) => {
    const {orderId, storedName} = req.params

    const selectedOrder = getOrder(shopId, orderId)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    const selectedFile = selectedOrder.files.find(file => file.storedName === storedName)
    if(!selectedFile) return res.status(404).json({error: "file not found"})

    res.setHeader("Content-Type", selectedFile.mimeType)

    res.setHeader(
        "Content-Disposition",
        `inline; filename*=UTF-8''${encodeURIComponent(selectedFile.fileName)}`
    )

    res.sendFile(path.join(uploadsDir, selectedFile.storedName), err => {
        if (err && !res.headersSent) {
            res.status(404).json({ error: "file missing on disk" })
        }
    })
})

app.get("/downloadFile/:orderId/files/:storedName",(req,res) => {
    const {orderId, storedName} = req.params

    const selectedOrder = getOrder(shopId, orderId)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    const selectedFile = selectedOrder.files.find(file => file.storedName === storedName)
    if(!selectedFile) return res.status(404).json({error: "file not found"})

    res.setHeader("Content-Type", selectedFile.mimeType)

    res.setHeader(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(selectedFile.fileName)}`
    )

    res.sendFile(path.join(uploadsDir, selectedFile.storedName), err => {
        if (err && !res.headersSent) {
            res.status(404).json({ error: "file missing on disk" })
        }
    })
})

app.patch("/order/:orderId", (req,res) => {
    const {orderId} = req.params
    const {orderDone} = req.body

    if(typeof orderDone !== "boolean"){
        return res.status(400).json({error: "orderDone must be a boolean"})
    }

    const selectedOrder = getOrder(shopId, orderId)
    if(!selectedOrder) return res.status(404).json({error: "order not found"})

    selectedOrder.files.forEach((file) => {
        file.done = orderDone
    })

    res.json(selectedOrder)
})

app.get("/orders", (req,res) => {
    const shopOrders = getShopOrders(shopId)
    res.json(shopOrders)
})

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ error: `File too large (max ${MAX_FILE_SIZE_MB} MB each)` })
        }
        if (err.code === "LIMIT_FILE_COUNT") {
            return res.status(400).json({ error: `Too many files (max ${MAX_FILES})` })
        }
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({ error: "Unexpected file field" })
        }
        return res.status(400).json({ error: err.message })
    }
    console.error(err)
    res.status(500).json({ error: "Something went wrong" })
})

app.listen(port, () => {
    console.log(` server is running at port: ${port}`)
})