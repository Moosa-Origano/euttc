import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import  "../../styles/playerProfile.css"


export async function findCurrentActiveSeason() {
    const { data, error} = await supabase
    .from("ims_seasons")
    .select("id")
    .eq("active", true)
    .single()

    return { data, error }
}

export default function TeamsList() {
    const [teams, setTeams] = useState([]);

    // getting all teams from database
    useEffect(() => {
        async function fetchTeams() {
            const { data: season, error: seasonErrors }  = await findCurrentActiveSeason()

            const { data, error } = await supabase
                .from("ims_teams")
                .select()
                .eq("season_id", season.id);

            if (error) {
                console.error(error.message);
                return;
            }

            // console.log("players:", data);
            // {
            // "id": 1,
            // "name": "Player A",
            // "created_at": "2026-12-27T17:53:19.302071+00:00"
            // }
            setTeams(data);
        }

        fetchTeams();
    }, []);

    return (
        <div className="matchListContainer">
            <table>
                <thead>
                    <tr>
                        <th>Team ID</th>
                        <th>Team Name</th>
                    </tr>
                </thead>
                <tbody>
                    {teams.map((team) => (
                        <tr key={team.id}
                            className = "clickableRow"
                        >
                            <td>{team.id}</td>
                            <td>{team.name}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}