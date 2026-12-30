import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"


async function findCurrentActiveSeason() {
    const { data, error } = await supabase
    .from("ims_seasons")
    .select("id")
    .eq("active", true)
    .single()

    return { data, error }
}

// HTML dropdowns return strings so need to cast to Number
async function assignPlayerToDatabase(seasonID, teamID, playerID) {
    const { data, error } = await supabase
    .from("ims_team_members")
    .insert({
        season_id: seasonID,
        team_id: Number(teamID),
        player_id: Number(playerID)
    })

    return { data, error }
}

export default function AssignPlayer({ refresh, refreshData }) {
    const [teams, setTeams] = useState([])
    const [players, setPlayers] = useState([])
    const [selectedTeam, setSelectedTeam] = useState("")
    const [selectedPlayer, setSelectedPlayer] = useState("")
    const [seasonID, setSeasonID] = useState(null)
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(false)


    useEffect(() => {
        async function fetchData() {

            // Getting current season
            const { data: season, error: seasonError } =
                await findCurrentActiveSeason()

            if (seasonError) {
                setMessage(seasonError.message)
                return
            }

            setSeasonID(season.id)

            // Getting teams from current season
            const { data: teams, error: teamsError } = await supabase
                .from("ims_teams")
                .select("id, name")
                .eq("season_id", season.id)
                .order("name")

            if (teamsError) {
                setMessage(teamsError.message)
                return
            }

            // Getting all players
            const { data: players, error: playersError } = await supabase
                .from("ims_players")
                .select("id, name")
                .order("name")

            if (playersError) {
                setMessage(playersError.message)
                return
            }

            // Getting players already assigned to teams
            const { data: members, error: membersError } = await supabase
                .from("ims_team_members")
                .select("player_id")
                .eq("season_id", season.id)

            if (membersError) {
                setMessage(membersError.message)
                return
            }

            // Filtering out players already assigned to teams
            const assignedPlayerIDs = members.map(member => member.player_id)

            const availablePlayers = players.filter(player =>
                !assignedPlayerIDs.includes(player.id)
            )

            setTeams(teams)
            setPlayers(availablePlayers)

            console.log(teams)
            console.log(availablePlayers)
        }

        fetchData()
    }, [refresh])

    async function handleSubmit(e) {

        setLoading(true)
        e.preventDefault()

        if (!selectedTeam || !selectedPlayer || !seasonID) {
            setMessage("Select a team and a player")
            return
        }

        setLoading(true)
        setMessage("")

        // assign player to team
        const { error } = await assignPlayerToDatabase(seasonID, selectedTeam, selectedPlayer)

        if (error) {
            console.log(error)
            setMessage(error.message)
        } else {
            setMessage("Successfully assigned player")
            setSelectedPlayer("")
            refreshData()
        }
        
        setLoading(false)
    }


    return (
        <div className="assignPlayer">
            <h2>Assign Player</h2>

            <form onSubmit={handleSubmit}>
                <select
                    value={selectedTeam}
                    onChange={event => setSelectedTeam(event.target.value)}
                    required
                >
                    <option value="">Select a team</option>

                    {teams.map(team => (
                        <option key={team.id} value={team.id}>
                            {team.name}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedPlayer}
                    onChange={event => setSelectedPlayer(event.target.value)}
                    required
                >
                    <option value="">Select a player</option>

                    {players.map(player => (
                        <option key={player.id} value={player.id}>
                            {player.name}
                        </option>
                    ))}
                </select>

                <button type="submit" disabled = {loading}>
                    {loading ? "Assigning...": "Assign Player"}
                </button>

                <p>{message}</p>
            </form>
        </div>
    )
}