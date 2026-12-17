import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
const API_URL = import.meta.env.VITE_API_URL

function OrdersPage() {
    const [orders, setOrder] = useState([])
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)
    const [isActiveOrder, setIsActiveOrder] = useState(true)

    async function loadOrders() {
        try{
            const res = await fetch(`${API_URL}/orders`)
            if(!res.ok) throw new Error(`Server Returned: ${res.status}`)
            setOrder(await res.json())
            setError(null)
        }catch(err){
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadOrders()
        const interval = setInterval(loadOrders, 5000)
        return () => clearInterval(interval)
    }, [])

    if(loading) return <div>loading...</div>
    if(error) return <div>Error: {error}</div>
    if(orders.length === 0) return <div>No orders yet</div>

    
    async function toggleFileDone(order, file, checked){
        try{
            const res = await fetch(`${API_URL}/order/${order.uniqueSubmitCode}/files/${file.storedName}`, {
                method: "PATCH",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({fileDone: checked})
            })

            if(!res.ok) throw new Error (`Server returned: ${res.status}`)
            
            const updatedOrder = await res.json() 

            setOrder(prevOrder =>
                prevOrder.map(
                    order => order.uniqueSubmitCode === updatedOrder.uniqueSubmitCode ? updatedOrder : order 
                )
            )
        }catch(err){
            setError(err.message)
        }
    }
    async function toggleOrderDone(order, checked){
        try{
            const res = await fetch(`${API_URL}/order/${order.uniqueSubmitCode}`, {
                method: "PATCH",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({orderDone: checked})
            })

            if(!res.ok) throw new Error (`Server returned: ${res.status}`)
            
            const updatedOrder = await res.json() 

            setOrder(prevOrder =>
                prevOrder.map(
                    order => order.uniqueSubmitCode === updatedOrder.uniqueSubmitCode ? updatedOrder : order 
                )
            )
        }catch(err){
            setError(err.message)
        }
    }

    const visibleOrders = orders.filter(order => isActiveOrder ? 
        order.files.some(file => !file.done) : 
        order.files.every(file => file.done) 
    )

    return(
        <div>
            <div>Orders</div>

            <div className="flex flex-row gap-2">
                <Button variant={isActiveOrder ? "default" : "outline"} onClick={() => setIsActiveOrder(true)} >Active</Button>
                <Button variant={isActiveOrder ? "outline" : "default"}  onClick={() => setIsActiveOrder(false)}>Done</Button>
            </div>

            {visibleOrders.map(order => (

                
                <div 
                    key={order.uniqueSubmitCode}
                    className="mt-5 ml-5 border w-sm p-4"
                >
                    <div className="text-3xl">{order.uniqueSubmitCode}</div>
                    <input
                        type="checkbox"
                        checked={order.files.every(file => file.done)}
                        onChange={e => toggleOrderDone(order, e.target.checked)}
                    ></input>
                    <div className="mb-2">{order.files.filter(file => file.done).length} of {order.files.length} printed/downloaded</div>

                    <div>Files: </div>
                    {order.files.filter(file => !file.done).map(file => (
                        <div key={file.storedName}>
                            <div className="flex justify-evenly"> 
                                <span className="truncate inline-block w-50">{file.fileName} </span>
                                <Button >P</Button>
                                <Button >D</Button>
                                <input 
                                    type="checkbox"
                                    checked={file.done}
                                    onChange={ e => toggleFileDone(order, file, e.target.checked)}
                                />
                            </div> 
                        </div>
                    ))}
                    {order.files.some(file => file.done) && 
                    <div>
                        <div>Printed/Downloaded</div>
                        {order.files.filter(file => file.done).map(file => (
                        <div key={file.storedName}>
                            <div className="flex justify-evenly"> 
                                <span className="truncate inline-block w-50">{file.fileName} </span>
                                <Button >P</Button>
                                <Button >D</Button>
                                <input 
                                    type="checkbox"
                                    checked={file.done}
                                    onChange={ e => toggleFileDone(order, file, e.target.checked)}
                                />
                            </div> 
                        </div>
                    ))}
                    </div>}
                </div>
            ))}
        </div>
    )
}

export default OrdersPage