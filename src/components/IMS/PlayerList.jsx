import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import  "../../styles/playerProfile.css"

export default function PlayerList({ refresh }) {
    const [players, setPlayers] = useState([]);

    // getting all IMS players from database
    useEffect(() => {
        async function fetchPlayers() {
            const { data, error } = await supabase
                .from("ims_players")
                .select();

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
            setPlayers(data);
        }

        fetchPlayers();
    }, [refresh]);

    return (
        <div className="matchListContainer">
            <table>
                <thead>
                    <tr>
                        <th>Player ID</th>
                        <th>Player Name</th>
                        <th>Player Team</th>
                    </tr>
                </thead>
                <tbody>
                    {players.map((player) => (
                        <tr key={player.id}
                            className = "clickableRow"
                        >
                            <td>{player.id}</td>
                            <td>{player.name}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}