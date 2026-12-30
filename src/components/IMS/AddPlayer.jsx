import { useState} from "react"
import { supabase } from "../../lib/supabase"

// adding player to ims_player table
async function addPlayerToDatabase(name) {
    const { data, error } = await supabase.from("ims_players").insert({ name: name.trim() })
    return ({data, error})
}

export default function AddPlayer({ refreshData }) {
    const [name, setName] = useState("")
    const [message, setMessage] = useState("")
    // need to prevent spamming the button from creating duplicate teams
    const [loading, setLoading] = useState("")

    async function handleSubmit(event) {
        event.preventDefault()

        // preventing empty player from being added
        if (name.trim() === "") {
            setMessage("Enter a player name")
            return;
        }

        setLoading(true)
        setMessage("")
        
        // waiting to add player to table
        const { data, error }  = await addPlayerToDatabase(name)

        if (error) {
            console.log(error)
            setMessage(error.message)
        } else {
            setMessage(`${name} added successfully`)
            setName("")
            refreshData()
        }

        setLoading(false)
    }
    return (
        <div className = "addPlayer">
            <h2>Add Player</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Player name"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    required
                />

                <button type = "submit" disabled = {loading}>
                    {loading ? "Adding..." : "Add Player"}
                </button>

                <p>{message}</p>

            </form>

        </div>
    )
}