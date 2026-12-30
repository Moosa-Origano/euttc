import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { NavLink } from "react-router-dom";


async function fetchTeams(seasonID) {
    const { data, error } = await supabase
        .from("ims_teams")
        .select(`
            id,
            name,
            ims_team_members (
                ims_players (
                    id,
                    name,
                    ratings_central_id
                )
            )
        `)
        .eq("season_id", seasonID)
        .order("name");

    if (error) {
        console.error(error);
        return;
    }

    const formattedTeams = data.map(team => ({
        id: team.id,
        name: team.name,
        players: team.ims_team_members.map(member =>
            member.ims_players
        )
    }));

    console.log(formattedTeams)


}

function IMS() {
    const [seasons, setSeasons] = useState([]);

    useEffect(() => {
        async function fetchSeasons() {
            const { data, error } = await supabase
                .from("ims_seasons")
                .select("*");

            if (error) {
                console.error(error);
                return;
            }

            console.log(data);
            setSeasons(data);
        }

        fetchSeasons();
        fetchTeams(2);
    }, []);

    return (
        <div>

            <nav className = "navbar">
            <NavLink to="/ims/admin">Admin</NavLink>
            </nav>
            <h1>IMS</h1>

            {seasons.map(season => (
                <p key={season.id}>
                    {season.name}
                </p>
            ))}
        </div>
    );
}

export default IMS;