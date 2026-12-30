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

export default function TeamsList({ refresh }) {
    const [teams, setTeams] = useState([]);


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

                        <ul>
                            {team.ims_team_members.map(member => (
                                <li key={member.ims_players.id}>
                                    {member.ims_players.name}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        )
}