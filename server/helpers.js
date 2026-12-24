function toFile(file){
    return {
        id: file.id,
        fileName: file.file_name,
        storedName: file.blob_name,
        mimeType: file.mime_type,
        size: file.size_bytes,
        done: file.done,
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
    email: account.email,
    role: account.role,
    createdAt: account.created_at
  };
}