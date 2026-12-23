import "dotenv/config" // need to be at the top so the variables exist before anything uses them.
import pg from 'pg';

const {Pool} = pg

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
})

const client = await pool.connect()

export async function getShopBySlug(slug){
    const {rows} = await pool.query('SELECT * FROM shops WHERE slug = $1 AND status =$2', [slug, "active"])
    return rows[0] || null
}

export async function codeExists(shopId, uniqueSubmitCode) { //check if submitcode already exist
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND submit_code = $2', [shopId, uniqueSubmitCode])
    return rows[0] || null
}

export async function createOrder({shopId, submitCode, files}){

    try{
        await client.query('BEGIN')

        const {rows} = await client.query(
            `INSERT INTO orders(shop_id, submit_code)
            VALUES($1,$2)
            RETURNING order_id,shop_id,submit_code,created_at`,
            [shopId, submitCode]
        )

        const order = rows[0] // rows is a array of objects not an object

        for (const file of files){
            await client.query(
                `INSERT INTO order_files(order_id,file_name, blob_name, mime_type, size_bytes)
                VALUES($1,$2,$3,$4,$5)`,
                [order.order_id,file.fileName, file.storedName, file.mimeType, file.size]
            )
        }

        await client.query('COMMIT')
        return order
    }catch(err){
        await client.query('ROLLBACK')
        throw err
    }finally{
        client.release()
    }
}

export async function getShopOrders(shopId) { //gets all orders for aspecific shop
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1', [shopId])
    return rows[0] || null
}

export async function setFileDone(shopId,orderId, storedName, fileDone){
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2 ORDER BY created_at', [shopId, orderId] )
    // gets the specific order with order id and shop id
    //gotten from the frontend and passed in the server route where this funcytion will eb used
    const order = rows[0] 

    if(!order)return null

    const {rows: done} = await pool.query(
        'UPDATE order_files SET done = $3 WHERE order_id = $1 AND blob_name = $2 RETURNING id',
        [order.order_id, storedName, fileDone]
    );

    if(done.length === 0) return null

    return order
}
export async function setOrderDone(shopId,orderId, storedName, fileDone){
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2 ORDER BY created_at', [shopId, orderId] )
    // gets the specific order with order id and shop id
    //gotten from the frontend and passed in the server route where this funcytion will eb used
    const order = rows[0] 

    if(!order)return null

    const {rows: done} = await pool.query(
        'UPDATE order_files SET done = $3 WHERE order_id = $1 AND blob_name = $2 RETURNING id',
        [order.order_id, storedName, fileDone]
    );

    if(done.length === 0) return null

    return order
}



// export function codeExists(shopId, uniqueSubmitCode) { //check if submitcode already exist
//     return orders.some( order => order.shopId === shopId && order.uniqueSubmitCode === uniqueSubmitCode)
// }
// export function getShopOrders(shopId) { //gets all orders for aspecific shop
//    return orders.filter(order => order.shopId === shopId) 
// }




