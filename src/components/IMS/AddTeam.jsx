import { useState} from "react"
import { supabase } from "../../lib/supabase"

// adding player to ims_player table
async function addTeamToDatabase(name, seasonID) {
    const { data, error } = await supabase.from("ims_teams").insert({ 
        name: name.trim(), 
        season_id: seasonID
    })
    return ({data, error})
}

async function findCurrentActiveSeason() {
    const { data, error} = await supabase
    .from("ims_seasons")
    .select("id")
    .eq("active", true)
    .single()

    return { data, error }
}

export default function AddTeam( { refreshData }) {
    const [name, setName] = useState("")
    const [message, setMessage] = useState("")
    // need to prevent spamming the button from creating duplicate players
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        // preventing empty team from being added
        if (name.trim() === "") {
            setMessage("Enter a team name")
            return;
        }

        setLoading(true)
        setMessage("")
        
        // finding current active season to add teams to, destructuring and renaming
        const {data: season, error: seasonError} = await findCurrentActiveSeason()
        if (seasonError) {
            console.log(seasonError)
            setMessage("No active season found")
            setLoading(false)
            return
        }


        // waiting to add team to table, pass team name, current active season id
        const { data, error }  = await addTeamToDatabase(name, season.id)

        if (error) {
            console.log(error)
            setMessage(error.message)
        } else {
            setMessage(`Team ${name} added successfully`)
            setName("")
            refreshData()
        }

        setLoading(false)
    }
    return (
        <div className = "addPlayer">
            <h2>Add Team</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Team name"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    required
                />

                <button type = "submit" disabled = {loading}>
                    {loading ? "Adding..." : "Add Team"}
                </button>
                
                <p>{message}</p>

            </form>

        </div>
    )
}