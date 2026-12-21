import { useState, useEffect } from "react";
import SearchBar from "./SearchBar.jsx";
import Papa from "papaparse";
import "./Leaderboard.css"

import PlayerProfile from "./playerProfile.jsx"

function Leaderboard( { players }) {
    const [searchPlayer, setSearchPlayer] = useState(""); // state to hold the search for player 
    const [matchHistory, setMatchHistory] = useState([]); // state to hold the match history data
    const [error, setError] = useState(null);
    const [rankingType, setRankingType] = useState("Rating")
    const [sortDirection, setSortDirection] = useState(false)
    const [selectedPlayerID, setSelectedPlayerID] = useState(null)
    const [selectedPlayerName, setSelectedPlayerName] = useState("")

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


    let sortedPlayers = [...players].sort((a, b) => b.Rating - a.Rating); // sort players by rating in descending order
    const currentPlayers = sortedPlayers.filter(player => player.LastPlayed >= "2026-09-01"); // filter players who have played since start of THIS semester
    


    // add rank, wins, losses, and winrate to each player object.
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
            winRate,
        };
    });

    // sort the players based on the chosen rank type and sort direction
    let sortedRankedPlayers = [...rankedPlayers].sort((a, b) => {
        if (sortDirection === true) { // ascending by default, gets flipped if button pressed
            return a[rankingType] - b[rankingType];
        } else {
            return b[rankingType] - a[rankingType];
        }
    });
    
    // filter players based on search input, ignoring case and whitespace
    const filteredPlayers = sortedRankedPlayers.filter(player => player.Name.toLowerCase().includes(searchPlayer.toLowerCase().trim())); 

    return (
        <div className="leaderboardContainer">
            <div className = "leaderboard">
                <button>7 Days</button>
                <button>30 Days</button>
                <button>Season</button>
                <button>All Time</button>
                <SearchBar searchPlayer={searchPlayer} setSearchPlayer={setSearchPlayer} /> {/* passing the search state and set state function to the SearchBar component */}

                <table>
                    <thead>
                        <tr>
                            <th><button onClick = {() => { setRankingType("Rating"); setSortDirection(!sortDirection); }}>Rank</button></th>
                            <th>Players</th>
                            <th><button onClick={() => {setRankingType("Rating"); setSortDirection(!sortDirection);}}>Rating</button></th>
                            <th><button onClick={() => {setRankingType("StDev"); setSortDirection(!sortDirection);}}>Standard Deviation</button></th>
                            <th><button onClick={() => {setRankingType("winRate"); setSortDirection(!sortDirection);}}>Winrate</button></th>
                            <th><button onClick={() => {setRankingType("wins"); setSortDirection(!sortDirection);}}>Wins</button></th>
                            <th><button onClick={() => {setRankingType("losses"); setSortDirection(!sortDirection);}}>Losses</button></th>
                            <th><button onClick={() => {setRankingType("LastPlayed"); setSortDirection(!sortDirection);}}>Last Played</button></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPlayers.map((player, index) => (
                            <tr key={player.ID}
                                // on click generate the playerprofile, only passing the relevent matches
                                onClick={() => { setSelectedPlayerID(player.ID); setSelectedPlayerName(player.Name)}}
                                className = "clickableRow"
                            >
                                <td>{player.rank}</td>
                                <td>{player.Name}</td>
                                <td>{player.Rating}</td>
                                <td>{player.StDev}</td>
                                <td>{player.winRate}%</td>
                                <td>{player.wins}</td>
                                <td>{player.losses}</td>
                                <td>{player.LastPlayed}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* rendering the player profile, only with the data filtered for our match id */}
            {selectedPlayerID !== null && (
                <PlayerProfile
                    playerName = {selectedPlayerName}
                    playerID = {selectedPlayerID}
                    matchHistory = {matchHistory.filter(match => match.PlayerID === selectedPlayerID)}
                    onClose={() => setSelectedPlayerID(null)}
                    />
            )}
        </div>
    );
}

export default Leaderboard;