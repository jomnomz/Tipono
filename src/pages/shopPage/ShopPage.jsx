import { useState, useEffect } from 'react'
import GuestNavBar from "@/components/navbars/GuestNavBar.jsx"
import { useParams } from 'react-router-dom'
import HeroSection from './sections/HeroSection.jsx'

const API_URL = import.meta.env.VITE_API_URL

export default function shopPage() {
    const {slug} = useParams()
  const [status, setStatus] = useState('loading')
  const [shop, setShop] = useState(null) // for the future, where we want to get the shops infos and putit inside the component

   useEffect(() => {
      setStatus('loading')
  
      async function loadShop(){
        try{  
          const res = await fetch(`${API_URL}/shops/${slug}`)
          if(res.status === 404) return setStatus('notFound')
          if(!res.ok) throw new Error(`error: ${res.status}`)
          setShop(await res.json())
          setStatus('found')
        }catch(err){
          console.error('could not load shop:', err)
          setStatus('error')
        }
      }
  
      loadShop()
    }, [slug])
  
    if (status === 'loading') return <div>Loading...</div>
    if (status === 'notFound') return <div>Shop doesn't exist</div>
    if (status === 'error') return <div>Something went wrong, please try again</div>

    return (
        <>
            <GuestNavBar shop={shop}></GuestNavBar>
            <HeroSection></HeroSection>
        </>
    )

}
