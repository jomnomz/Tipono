export function toFile(file){
    return {
        id: file.id,
        fileName: file.file_name,
        storedName: file.blob_name,
        mimeType: file.mime_type,
        size: file.size_bytes,
        done: file.done,
    };
}

export function toShop(shop) {
  return {
    shopId: shop.shop_id,
    shopName: shop.shop_name,
    slug: shop.slug,
    timezone: shop.timezone,
    status: shop.status,
    createdAt: shop.created_at
  };
}

export function toOrder(order, files) {
  return {
    orderId: order.order_id,
    shopId: order.shop_id,
    uniqueSubmitCode: order.submit_code,
    createdAt: order.created_at,
    files: files.map(toFile),
  };
}
export function toAccount(account) {
  return {
    accountId: account.account_id,
    shopId: account.shop_id,
    shopSlug: account.shop_slug,
    shopName: account.shop_name,
    email: account.email,
    role: account.role,
    createdAt: account.created_at
  };
}