import "dotenv/config" // need to be at the top so the variables exist before anything uses them.
import express from "express"
import cors from "cors"
import multer from "multer"
import { randomInt } from "crypto"
import {BlobServiceClient} from "@azure/storage-blob"
import fs from "fs/promises"
import {MAX_VALUES} from "./constants.js"
import {createOrder, getShopBySlug, setFileDone, getShopOrders,getFile, codeExists, setOrderDone, getAccount} from "./storage.js"



const app = express();

const corsOptions = {
    origin: ["http://localhost:5175"],
    methods: ["GET","POST","PATCH"]
}

app.use(express.json())

app.use(cors(corsOptions))

const port = process.env.PORT || 8080

const upload = multer({
    dest: "uploads/",
    limits: {
        files: MAX_VALUES.MAX_FILES,
        fileSize: MAX_VALUES.MAX_FILE_SIZE_MB * 1024 * 1024
    }
})

const submitCodeLength = 3;

//"ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ";
const numbers = "23456789";

const hasLetter = new RegExp(`[${letters}]`)
const hasNumber = new RegExp(`[${numbers}]`)

const conn = process.env.AZURE_STORAGE_CONNECTION_STRING
if(!conn) throw new Error(`Missing azure storage connection string in .env`)

const service = BlobServiceClient.fromConnectionString(conn)//means fromConnectionString(conn) = use this key to connect to, BlobServiceClient = azure storage account
const container = service.getContainerClient("uploads") //points to the container named ("uploads")in the storage account
await container.createIfNotExists() // create container if it doesnt exist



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

async function generateUniqueSubmitCode(shopId){
    let uniqueSubmitCode

    do {
        uniqueSubmitCode = generateSubmitCode()
    }while(await codeExists(shopId, uniqueSubmitCode))
    
    return uniqueSubmitCode
}

app.get("/shops/:slug", async (req,res) => {

    try{
        const {slug} = req.params
        const shop = await getShopBySlug(slug)
        if (!shop) return res.status(404).json({ error: "Shop not found" })
        res.json(shop)
    }catch (err) {
        console.error(err)
        res.status(500).json({ error: "Server error" })
    }
})

app.post("/upload/:slug", upload.array("files"), async (req, res) => {

    if(!req.files || req.files.length === 0){
        return res.status(400).json({error: "No files submitted"})
    }

    try{
        const {slug} = req.params
        const shop = await getShopBySlug(slug)

        if(!shop) {
            return res.status(403).json({error: "Shop not found"})
        }
        if(shop.status !== 'active') {
            return res.status(403).json({error: "Shop is not active"})
        }

        const shopId = shop.shop_id


        await Promise.all(req.files.map(async (file) => {
            const blob = container.getBlockBlobClient(file.filename)
            await blob.uploadFile(file.path, {
                blobHTTPHeaders: {blobContentType: file.mimetype}
            })
        }))

        const order = await createOrder({
            shopId,
            uniqueSubmitCode: await generateUniqueSubmitCode(shopId),
            files: req.files.map(file => ({
                fileName: file.originalname,
                storedName: file.filename,
                mimeType: file.mimetype,
                size: file.size, 
                done: false
            })), 
        })    

        res.json(order) 
    }catch(err){
        console.error("Upload failed:", err.message)
        return res.status(500).json({ error: "Upload failed" })
    }finally{
        await Promise.all(req.files.map(file => fs.unlink(file.path).catch(() => {})))
    }
})

app.get("/shops/:slug/orders",async (req,res) => {
    const { slug } = req.params
    const shop = await getShopBySlug(slug)
    if (!shop) return res.status(404).json({ error: "Shop not found" })
    const shopId = shop.shop_id

    const shopOrders = await getShopOrders(shopId)
    res.json(shopOrders)
})

app.get("/account/:email",async (req,res) => {

    try{
        const { email } = req.params
        const account = await getAccount(email)
        if (!account) return res.status(404).json({ error: "account not found" })

        res.json(account)
    }catch(err){
        console.error(err);
        res.status(500).json({ error: "Failed to load account" });  
    }
})

app.patch("/shops/:slug/fileCheckDone/:orderId/files/:storedName",async(req,res) => {
    const {slug, orderId, storedName} = req.params
    const {fileDone} = req.body

    if(typeof fileDone !== "boolean"){
        return res.status(400).json({error: "fileDone must be a boolean"})
    }

    try{
        const shop = await getShopBySlug(slug)
        if (!shop) return res.status(404).json({ error: "Shop not found" })
        const shopId = shop.shop_id

        const order = await setFileDone(shopId, orderId, storedName, fileDone)
        if (!order) return res.status(404).json({ error: "Order or file not found" });

        res.json(order)
    }catch(err){
        console.error("updating done state failed:", err.message)
        return res.status(500).json({ error: "updating done state failed" })        
    }
})

app.patch("/shops/:slug/orderCheckDone/:orderId",async (req,res) => {
    const {slug, orderId} = req.params
    const {orderDone} = req.body

    if(typeof orderDone !== "boolean"){
        return res.status(400).json({error: "orderDone must be a boolean"})
    }

    try{
        const shop = await getShopBySlug(slug)
        if (!shop) return res.status(404).json({ error: "Shop not found" })
        const shopId = shop.shop_id

        const order = await setOrderDone(shopId, orderId, orderDone)
        if (!order) return res.status(404).json({ error: "Order or files not found" });

        res.json(order)
    }catch(err){
        console.error("updating done state failed:", err.message)
        return res.status(500).json({ error: "updating done state failed" })    
    }
})

app.get("/shops/:slug/printFile/:orderId/files/:storedName",async (req,res) => {
    const {slug, orderId, storedName} = req.params

    try{
        const shop = await getShopBySlug(slug)
        const shopId = shop.shop_id

        const file = await getFile(shopId, orderId, storedName)
        if (!file) return res.status(404).json({ error: "file not found" });

        const blob = container.getBlockBlobClient(file.blob_name)
        const download = await blob.download()

        res.setHeader("Content-Type", file.mime_type)

        res.setHeader(
            "Content-Disposition",
            `inline; filename*=UTF-8''${encodeURIComponent(file.file_name)}`
        )

        download.readableStreamBody.pipe(res)
    }catch(err){
        if (!res.headersSent) res.status(404).json({ error: "file missing in storage" })
    }
})

app.get("/shops/:slug/downloadFile/:orderId/files/:storedName",async (req,res) => {
    const {slug, orderId, storedName} = req.params

    try{

        const shop = await getShopBySlug(slug)
        const shopId = shop.shop_id

        const file = await getFile(shopId, orderId, storedName)
        if (!file) return res.status(404).json({ error: "file not found" });

        const blob = container.getBlockBlobClient(file.blob_name)
        const download = await blob.download()

        res.setHeader("Content-Type", file.mime_type)

        res.setHeader(
            "Content-Disposition",
            `attachment; filename*=UTF-8''${encodeURIComponent(file.file_name)}`
        )

        download.readableStreamBody.pipe(res)
    }catch(err){
        if (!res.headersSent) res.status(404).json({ error: "file missing in storage" })
    }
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