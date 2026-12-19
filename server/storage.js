const orders = []

export function saveOrder(order){
    orders.push(order)
    return order
}
export function getAllOrders(shopId) { 
    return orders.filter(order => order.shopId === shopId)
}
export function getOrder(shopId, orderId) {
    return orders.find(order => order.shopId === shopId && order.orderId === orderId)
}
export function codeExists(shopId, uniqueSubmitCode) { //check if submitcode already exist
    return orders.some( order => order.shopId === shopId && order.uniqueSubmitCode === uniqueSubmitCode)
}
export function getShopOrders(shopId) { //gets all orders for aspecific shop
   return orders.filter(order => order.shopId === shopId) 
}




