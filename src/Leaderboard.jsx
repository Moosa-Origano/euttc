import { useState, useEffect } from "react";
import SearchBar from "./SearchBar.jsx";
import Papa from "papaparse";


function Leaderboard( { players }) {
    const [searchPlayer, setSearchPlayer] = useState(""); // state to hold the search for player 
    const [matchHistory, setMatchHistory] = useState([]); // state to hold the match history data
    const [error, setError] = useState(null);
    let rankingType = "rating"; // default ranking type is rating

    useEffect(() => {
        async function fetchMatchHistory() {
            try {
                const matchData = await fetch("/data/MatchHistory.csv");
                if (!matchData.ok) {
                    throw new Error("No match history data found.");
                }

                const matchCSV = await matchData.text()

                const matchResults = Papa.parse(matchCSV, {
                    header: true,
                    dynamicTyping: true,
                    skipEmptyLines: true
                })
            
                if (matchResults.errors.length > 0) {
                    throw new Error("Could not parse match history data, but MatchHistory.csv file was found.");
                }

                setMatchHistory(matchResults.data); // setting all match history info into state
                console.log(matchHistory.data);


            } catch (err) {
                setError(err.message);
            }

        }
        fetchMatchHistory();
    }, [])


    const sortedPlayers = [...players].sort((a, b) => b.Rating - a.Rating); // sort players by rating in descending order
    const currentPlayers = sortedPlayers.filter(player => player.LastPlayed >= "2026-09-01"); // filter players who have played since start of THIS semester

    // add rank to each player based on their position in the sorted array. can't just calculate it anymore as we filter the list 
    const rankedPlayers = currentPlayers.map((player, index) => {
        const playerMatches = matchHistory.filter(match => match.PlayerID === player.ID && match.EventDate >= "2026-09-01"); // filter match history for matches played by each player since start of THIS semester
        const wins = playerMatches.filter(match => match.WonLost === "W").length; // count no. of wins per player
        const losses = playerMatches.filter(match => match.WonLost === "L").length; // count no. of losses per player
        const totalMatches = wins + losses;

        let winRate = 0;
        if (totalMatches !== 0) {
            winRate = ((wins / totalMatches) * 100).toFixed(1)
        }
        return {
            ...player,
            rank: index + 1,
            wins,
            losses,
            winRate
        };
    });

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
                        <th>Winrate</th>
                        <th>Wins</th>
                        <th>Losses</th>
                        <th>Last Played</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredPlayers.map((player, index) => (
                        <tr key={player.ID}>
                            <td>{player.rank}</td>
                            <td>{player.Name}</td>
                            <td>{player.Rating}</td>
                            <td>{player.winRate}%</td>
                            <td>{player.wins}</td>
                            <td>{player.losses}</td>
                            <td>{player.LastPlayed}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Leaderboard;