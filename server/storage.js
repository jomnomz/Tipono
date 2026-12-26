import "dotenv/config" // need to be at the top so the variables exist before anything uses them.
import pg from 'pg';
import {toFile, toOrder, toAccount, toShop} from "./helpers.js"

const {Pool} = pg

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
})

export async function getShopBySlug(slug){
    const {rows} = await pool.query('SELECT * FROM shops WHERE slug = $1 AND status =$2', [slug, "active"])
    const shop = rows[0]
    if(!shop) return null

    return toShop(shop);
}

export async function codeExists(shopId, uniqueSubmitCode) { //check if submitcode already exist
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND submit_code = $2', [shopId, uniqueSubmitCode])
    return rows[0] || null
}

export async function getOrder(shopId, orderId) {
  const { rows } = await pool.query(
    'SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2',
    [shopId, orderId]
  );
  const order = rows[0];
  if (!order) return null;

  const { rows: files } = await pool.query(
    'SELECT * FROM order_files WHERE order_id = $1 ORDER BY id',
    [order.order_id]
  );

  return toOrder(order, files);
}


export async function createOrder({shop, uniqueSubmitCode, files}){
    const client = await pool.connect()

    try{
        await client.query('BEGIN')

        const {rows} = await client.query(
            `INSERT INTO orders(shop_id, submit_code)
            VALUES($1,$2)
            RETURNING order_id,shop_id,submit_code,created_at`,
            [shop.shopId, uniqueSubmitCode]
        )

        const order = rows[0] // rows is a array of objects not an object

        for (const file of files){
            await client.query(
                `INSERT INTO order_files(order_id,file_name, blob_name, mime_type, size_bytes)
                VALUES($1,$2,$3,$4,$5)`,
                [order.order_id,file.fileName, file.storedName, file.mimeType, file.size]
            )
        }

        const totalBytesUploaded = files.reduce((sum, file) => sum + file.size, 0)

        await client.query(
            `INSERT INTO usage_daily (shop_id, day, orders_count, files_count, bytes_uploaded)
            VALUES ($1, (now() AT TIME ZONE $4)::date, 1, $2, $3)
            ON CONFLICT (shop_id, day) DO UPDATE SET
                orders_count   = usage_daily.orders_count + 1,
                files_count    = usage_daily.files_count + EXCLUDED.files_count,
                bytes_uploaded = usage_daily.bytes_uploaded + EXCLUDED.bytes_uploaded`,
            [shop.shopId, files.length, totalBytesUploaded, shop.timezone]
        )

        await client.query('COMMIT')
        return toOrder(order, [])
    }catch(err){
        await client.query('ROLLBACK')
        throw err
    }finally{
        client.release()
    }
}

export async function getShopOrders(shopId) { //gets all orders for aspecific shop
    const {rows: orders} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 ORDER BY created_at', [shopId])
    if (orders.length === 0) return [];

    const orderIds = orders.map(order => order.order_id);
    const { rows: files } = await pool.query(
        'SELECT * FROM order_files WHERE order_id = ANY($1::uuid[]) ORDER BY id',
        [orderIds]
    );

    return orders.map(order =>
        toOrder(order, files.filter(f => f.order_id === order.order_id))
    );
}

export async function setFileDone(shopId,orderId, storedName, fileDone){
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2', [shopId, orderId] )
    // gets the specific order with order id and shop id
    //gotten from the frontend and passed in the server route where this funcytion will eb used
    const order = rows[0] 

    if(!order)return null

    const {rows: updated} = await pool.query(
        'UPDATE order_files SET done = $3 WHERE order_id = $1 AND blob_name = $2 RETURNING id',
        [order.order_id, storedName, fileDone]
    );

    if (updated.length === 0) return null;

    return await getOrder(shopId, orderId)

}
export async function setOrderDone(shopId,orderId, orderDone){
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2', [shopId, orderId] )
    const order = rows[0] 

    if(!order)return null

    await pool.query(
        'UPDATE order_files SET done = $2 WHERE order_id = $1',
        [order.order_id, orderDone]
    );

    return await getOrder(shopId, orderId)
}

export async function getFile(shopId, orderId, storedName){
    const {rows} = await pool.query('SELECT * FROM orders WHERE shop_id = $1 AND order_id = $2', [shopId, orderId] )
    const order = rows[0] 
    
    if(!order)return null

    const {rows: files} = await pool.query(
        'SELECT * FROM order_files WHERE order_id = $1 AND blob_name = $2', 
        [order.order_id, storedName] 
    )

    const file = files[0]
    if(!file) return null

    return toFile(file);
}

export async function getAccount(email) {
  const { rows } = await pool.query(
    `SELECT accounts.*, shops.slug AS shop_slug, shops.shop_name
    FROM accounts
    JOIN shops ON shops.shop_id = accounts.shop_id
    WHERE accounts.email = $1`,
    [email]
  );
  const account = rows[0];
  if (!account) return null;

  return toAccount(account);
}





