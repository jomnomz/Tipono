import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button";
import SearchBox from "@/components/SearchBox.jsx"
import AdminNavBar from "@/components/NavBars/AdminNavBar.jsx"
import { cn } from "@/lib/utils";
import { useParams } from 'react-router-dom'


const API_URL = import.meta.env.VITE_API_URL

export default function OrdersPage() {
    const {slug} = useParams()
    const [orders, setOrder] = useState([])
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)
    const [isActiveOrder, setIsActiveOrder] = useState(true)
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();

    async function loadOrders() {
        try{
            const res = await fetch(`${API_URL}/shops/${slug}/orders`)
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

    const visibleOrders = orders.filter(order => isActiveOrder ? 
        order.files.some(file => !file.done) : 
        order.files.every(file => file.done) 
    )

    const filteredOrders = visibleOrders.filter( 
    (order) =>
        !q ||
        order.uniqueSubmitCode.toLowerCase().includes(q) ||
        order.files.some((file) => file.fileName.toLowerCase().includes(q))
    );

    async function toggleFileDone(order, file, checked){
        try{
            const res = await fetch(`${API_URL}/shops/${slug}/fileCheckDone/${order.orderId}/files/${file.storedName}`, {
                method: "PATCH",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({fileDone: checked})
            })

            if(!res.ok) throw new Error (`Server returned: ${res.status}`)
            
            const updatedOrder = await res.json() 

            setOrder(prevOrder =>
                prevOrder.map(
                    order => order.orderId === updatedOrder.orderId ? updatedOrder : order 
                )
            )
        }catch(err){
            setError(err.message)
        }
    }
    async function toggleOrderDone(order, checked){
        try{
            const res = await fetch(`${API_URL}/shops/${slug}/orderCheckDone/${order.orderId}`, {
                method: "PATCH",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({orderDone: checked})
            })

            if(!res.ok) throw new Error (`Server returned: ${res.status}`)
            
            const updatedOrder = await res.json() 

            setOrder(prevOrder =>
                prevOrder.map(
                    order => order.orderId === updatedOrder.orderId ? updatedOrder : order 
                )
            )
        }catch(err){
            setError(err.message)
        }
    }

    async function handleCopyImage(order,file){
        try{
            const url = `${API_URL}/shops/${slug}/printFile/${order.orderId}/files/${file.storedName}`
            const res = await fetch(url)

            if(!res.ok) throw new Error(`Server returned: ${res.status}`)
            
            let blob = await res.blob()

            if(blob.type !== "image/png") blob = await toPngBlob(blob)

            await navigator.clipboard.write([
                new ClipboardItem({"image/png" : blob})
            ])
        }catch(err){
            setError(err.message)
        }
    }

    async function toPngBlob(blob){
        const bitmap = await createImageBitmap(blob)
        const canvas = document.createElement("canvas")
        canvas.width = bitmap.width
        canvas.height = bitmap.height
        canvas.getContext("2d").drawImage(bitmap, 0, 0)
        return new Promise(resolve => canvas.toBlob(resolve, "image/png"))
    }

    function handlePrint(order, file){
       const url = `${API_URL}/shops/${slug}/printFile/${order.orderId}/files/${file.storedName}`
       window.open(url, "_blank")
    }
    function handleDownload(order, file){
       const url = `${API_URL}/shops/${slug}/downloadFile/${order.orderId}/files/${file.storedName}`
       window.location.href = url
    }

    return(
        <div>
            <div>Orders</div>
            
            <AdminNavBar />

            {error && <div>Error: {error}</div>}

            <SearchBox 
                classname="w-md"
                items={orders}
                optionsHidden={false}
                onQueryChange={setQuery}
                getKey={(order) => order.orderId}
                getLabel={(order) => order.uniqueSubmitCode} // not nescessary since option is hidden
                getSearchText={(order) => `${order.uniqueSubmitCode}, ${order.files.map(file => file.fileName)}`}
                placeholder="Search for an Order/File..."
            />

            <div className="flex flex-row gap-2">
                <Button variant={isActiveOrder ? "default" : "outline"} onClick={() => setIsActiveOrder(true)} >Active</Button>
                <Button variant={isActiveOrder ? "outline" : "default"}  onClick={() => setIsActiveOrder(false)}>Done</Button>
            </div>

            {loading && <div>loading...</div>}
            {orders.length === 0 && <div>No orders yet</div>}

            {filteredOrders.map(order => (

                <div 
                    key={order.orderId}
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

                                    {file.mimeType.startsWith("image/") ? 
                                        <Button 
                                            onClick={() => handleCopyImage(order, file)}
                                        >C</Button> : 
                                        <Button 
                                            onClick={() => handlePrint(order, file)}
                                        >P</Button>
                                    }
                                        <Button 
                                            onClick={() => handleDownload(order, file)}
                                        >D</Button>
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
                                <Button 
                                    onClick={() => handlePrint(order, file)}
                                >P</Button>
                                <Button>D</Button>
                                <input 
                                    type="checkbox"
                                    checked={file.done}
                                    onChange={ e => toggleFileDone(order, file, e.target.checked)}
                                />
                            </div> 
                        </div>
                    ))}
                    </div>}
                    <div>
                        <div>Created At:</div>
                        <div>{order.createdAt}</div> 
                    </div>
                </div>
            ))}
        </div>
    )
}