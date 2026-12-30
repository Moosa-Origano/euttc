import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import  "../../styles/TeamList.css"


export async function findCurrentActiveSeason() {
    const { data, error} = await supabase
    .from("ims_seasons")
    .select("id")
    .eq("active", true)
    .single()

    return { data, error }
}

async function removePlayerFromTeam(teamID, playerID) {
    const { error } = await supabase
    .from("ims_team_members")
    .delete()
    .eq("team_id", teamID)
    .eq("player_id", playerID)
    .select()
    .single()

    return { error }

}

export default function TeamsList({ refresh, refreshData }) {
    const [teams, setTeams] = useState([]);


    // 
    async function handleRemove(teamID, playerID, playerName) {
        const confirmed = window.confirm(`Remove ${playerName} from team?`)
        if (!confirmed) {
            return
        }

        const { error } = await removePlayerFromTeam(teamID, playerID)
        if (error) {
            console.log(error.message)
            return
        }
        refreshData()
    }

    // getting all teams from database
    useEffect(() => {
        async function fetchTeams() {
            const { data: season, error: seasonErrors }  = await findCurrentActiveSeason()
            
            // fetching ID, name of each team, and for each membership record, retrieve the corresponding playerID and name
            const { data, error } = await supabase
                .from("ims_teams")
                .select(`
                    id,
                    name,
                    ims_team_members (
                        ims_players (
                            id, 
                            name
                        ))
                    
                    `)
                .eq("season_id", season.id)
                .order("name")

            if (error) {
                console.error(error.message);
                return;
            }

            // console.log("players:", data);
            // {
            //     "id": 1,
            //     "name": "Team A",
            //     "ims_team_members": [
            //         {
            //             "ims_players": {
            //                 "id": 1,
            //                 "name": "Player A"
            //             }
            //         },
            //         {
            //             "ims_players": {
            //                 "id": 2,
            //                 "name": "Player B"
            //             }
            //         }
            //     ]
            // }
            setTeams(data);
        }

        fetchTeams();
    }, [refresh]);

    return (
            <div className="teamsList">
                <h2>Teams</h2>

                {teams.length === 0 && <p>No teams added yet.</p>}

                {teams.map(team => (
                    <div className="team" key={team.id}>
                        <h3>{team.name}</h3>

                        <p>Players: {team.ims_team_members.length}</p>

                        {team.ims_team_members.length === 0 && (
                            <p>No players assigned yet.</p>
                        )}

                        <ul className = "teamPlayerList">
                            {team.ims_team_members.map(member => (
                                <li key={member.ims_players.id}>
                                    {member.ims_players.name}

                                    <button 
                                    className="removePlayer" 
                                    onClick={() => handleRemove(team.id, member.ims_players.id, member.ims_players.name)}>
                                        Remove
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        )
}