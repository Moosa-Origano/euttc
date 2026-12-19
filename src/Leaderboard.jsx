import { useState, useEffect } from "react";
import SearchBar from "./SearchBar.jsx";

function Leaderboard( { players }) {
    const [searchPlayer, setSearchPlayer] = useState(""); // state to hold the search for player 
    let rankingType = "rating"; // default ranking type is rating

    const sortedPlayers = [...players].sort((a, b) => b.Rating - a.Rating); // sort players by rating in descending order
    const rankedPlayers = sortedPlayers.map((player, index) => ({...player, rank: index + 1 })); // add rank to each player based on their position in the sorted array
    const filteredPlayers = rankedPlayers.filter(player => player.Name.toLowerCase().includes(searchPlayer.toLowerCase().trim())); // filter players based on search input, ignoring case and whitespace

    return (
        <div>
            <SearchBar searchPlayer={searchPlayer} setSearchPlayer={setSearchPlayer} /> {/* passing the search state and set state function to the SearchBar component */}

            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Players</th>
                        <th>Rating</th>
                        <th>Last Played</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredPlayers.map((player, index) => (
                        <tr key={player.ID}>
                            <td>{player.rank}</td>
                            <td>{player.Name}</td>
                            <td>{player.Rating}</td>
                            <td>{player.LastPlayed}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Leaderboard;