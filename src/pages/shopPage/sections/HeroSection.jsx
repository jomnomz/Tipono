import { useState } from 'react'
import FileUploader from '@/components/FileUploader.jsx'
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal.jsx"
import { useParams } from 'react-router-dom'


const API_URL = import.meta.env.VITE_API_URL
export default function HeroSection() {

  const [files, setFiles] = useState([])

  const [open, setOpen] = useState(false)

  const [submitCode, setSubmitCode] = useState("")

  const [uploading, setUploading] = useState(false)

  const {slug} = useParams()

  const handleUpload = async () => {

    if(files.length === 0){
      return
    }

    if(uploading) return

    const formData = new FormData()

    files.forEach((file) => {
      formData.append("files", file)
    })

    try{
      setUploading(true)

      const res = await fetch(`${API_URL}/upload/${slug}`,{
        method: 'POST',
        body: formData
      })

      if(!res.ok)throw new Error(`Upload Failed: ${res.status}`)

      const order = await res.json()
      console.log(order)

      setSubmitCode(order.uniqueSubmitCode)
      setFiles([])
      setOpen(true)

    }catch(err){
      console.error('server not reached: ', err)
      return
    }finally{
      setUploading(false)
    }
  }

  return (
    <>
      <div className="m-5 flex justify-center">
          <div className="mt-50">
              <FileUploader 
                prevFiles={files}
                onChange={setFiles}
                // fileLimitInput={10}
                // maxSize={1000 * 1024 * 1024}
              ></FileUploader>
              <Button 
                  hidden={files.length === 0} 
                  onClick= {() => handleUpload()}
                  className="w-sm mt-1"
              >Submit</Button>

              <Modal 
                  open={open}
                  onOpenChange={setOpen}
                  title={"Order ID"}
                  description={"Say or show your order id to the owner"}
                  persistent
                  footer={<Button className="w-full">Save</Button>
                }
              >
                <div className="flex justify-evenly items-center">
                  <div className="text-6xl text-center">{submitCode}</div>
                </div>
              </Modal>
          </div>
      </div> 
    </>
  )
}
