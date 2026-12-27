import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);


// import { useEffect, useState } from 'react'

// import { supabase } from './lib/supabaseClient'

// function App() {
//   const [instruments, setInstruments] = useState([])

//   useEffect(() => {
//     getInstruments()
//   }, [])

//   async function getInstruments() {
//     const { data, error } = await supabase.from('instruments').select()

//     if (error) {
//       console.error(error)
//       return
//     }

//     setInstruments(data)
//   }

//   return (
//     <ul>
//       {instruments.map((instrument) => (
//         <li key={instrument.id}>{instrument.name}</li>
//       ))}
//     </ul>
//   )
// }

// export default App