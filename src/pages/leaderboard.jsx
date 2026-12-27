import { useState, useEffect } from "react";
import SearchBar from "../components/LeaderboardComponents/SearchBar.jsx";
import Papa from "papaparse";
import "../styles/Leaderboard.css"
import nameChange from "../../scripts/nameChange.js";
import PlayerProfile from "../components/LeaderboardComponents/playerProfile.jsx"

function Leaderboard( { players }) {
    const [searchPlayer, setSearchPlayer] = useState(""); // state to hold the search for player 
    const [matchHistory, setMatchHistory] = useState([]); // state to hold the match history data
    const [ratingHistory, setRatingHistory] = useState([]);
    const [error, setError] = useState(null);
    const [rankingType, setRankingType] = useState("Rating")
    const [sortDirection, setSortDirection] = useState(false)
    const [selectedPlayerObject, setSelectedPlayerObject] = useState(null)
    const [expandedView, setExpandedView] = useState(false)
    // for setting season or alltime, determining what data is shown for the graph and playerlist
    const [timePeriod, setTimePeriod] = useState("season")


    useEffect(() => {
        async function fetchMatchAndRatingHistory() {
            try {
                const matchData = await fetch("/data/MatchHistory.csv");
                const ratingData = await fetch ("/data/RatingHistory.csv");

                if (!matchData.ok) {
                    throw new Error("No match history data found.");
                }

                if (!ratingData.ok) {
                    throw new Error("No rating history data found")
                }

                const matchCSV = await matchData.text()
                const ratingCSV = await ratingData.text()

                const matchResults = Papa.parse(matchCSV, {
                    header: true,
                    dynamicTyping: true,
                    skipEmptyLines: true
                })

                const ratingResults = Papa.parse(ratingCSV, {
                    header: true,
                    dynamicTyping: true,
                    skipEmptyLines: true
                })
            
                if (matchResults.errors.length > 0) {
                    throw new Error("Could not parse match history data, but MatchHistory.csv file was found.");
                }

                if (ratingResults.errors.length > 0) {
                    throw new Error("Could not parse match history data, but MatchHistory.csv file was found.");
                }

                setMatchHistory(matchResults.data); // setting all match history info into state
                setRatingHistory(ratingResults.data)

            } catch (err) {
                setError(err.message);
            }

        }
        fetchMatchAndRatingHistory();
    }, [])


    let sortedPlayers = [...players].sort((a, b) => b.Rating - a.Rating); // sort players by rating in descending order
    const currentPlayers = sortedPlayers.filter(player => player.LastPlayed >= "2026-09-01"); // filter players who have played since start of THIS semester
    

    // add rank, wins, losses, and winrate to each player object.
    const rankedPlayers = currentPlayers.map((player, index) => {

        // filter match history for matches played by each player since start of THIS semester unless we have alltime, then all match history
        const playerMatches = (timePeriod === "season") ?
        matchHistory.filter(match => match.PlayerID === player.ID && match.EventDate >= "2026-09-01") 
        : matchHistory.filter(match => match.PlayerID === player.ID)

        // count no. of wins/losses per player by filtering for wins and calculating length of array
        const wins = playerMatches.filter(match => match.WonLost === "W").length; 
        const losses = playerMatches.filter(match => match.WonLost === "L").length; 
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
            // changing from LastName, FirstName -> FirstName LastName
            Name: nameChange(player.Name)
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
        <>
        <h1>Edinburgh University Table Tennis Club Leaderboard</h1>
        <div className="leaderboardContainer">
            <div className = "leaderboard">
                <button onClick = {() => setExpandedView(!expandedView)}>Change View</button>
                {/* selecting all match history or just since the start of this academic year */}
                <select value = {timePeriod} onChange={(e) => setTimePeriod(e.target.value)}>
                        <option value ="season">Season</option>
                        <option value = "allTime">All time</option>
                </select>

                {/* passing the search state and set state function to the SearchBar component */}
                <SearchBar searchPlayer={searchPlayer} setSearchPlayer={setSearchPlayer} />

                {/* conditionally rendering more or less depending on expanded view button being clicked */}
                {expandedView &&
                <div className = "playerRowContainer">
                <table>
                    <thead>
                        <tr>
                            <th><button onClick = {() => { setRankingType("Rating"); setSortDirection(!sortDirection); }}>Rank</button></th>
                            <th>Players</th>
                            <th><button onClick={() => {setRankingType("Rating"); setSortDirection(!sortDirection);}}>Rating</button></th>
                            <th><button onClick={() => {setRankingType("StDev"); setSortDirection(!sortDirection);}}>SD</button></th>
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
                                onClick={() => { setSelectedPlayerObject(player)}}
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
                }

                {/* alternative: only generating rank, players, rating, winrate */}
                {!expandedView &&
                <div className = "playerRowContainer">
                <table>
                    <thead>
                        <tr>
                            <th><button onClick = {() => { setRankingType("Rating"); setSortDirection(!sortDirection); }}>Rank</button></th>
                            <th>Players</th>
                            <th><button onClick={() => {setRankingType("Rating"); setSortDirection(!sortDirection);}}>Rating</button></th>
                            <th><button onClick={() => {setRankingType("winRate"); setSortDirection(!sortDirection);}}>Winrate</button></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPlayers.map((player, index) => (
                            <tr key={player.ID}
                                // on click generate the playerprofile, only passing the relevent matches
                                onClick={() => { setSelectedPlayerObject(player)}}
                                className = "clickableRow"
                            >
                                <td>{player.rank}</td>
                                <td>{player.Name}</td>
                                <td>{player.Rating}</td>
                                <td>{player.winRate}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
                }


            </div>
            {/* rendering the player profile, only with the data filtered for our match id */}
            {selectedPlayerObject !== null && (
                <PlayerProfile
                    playerObject = {selectedPlayerObject}
                    matchHistory = {matchHistory.filter(match => match.PlayerID === selectedPlayerObject.ID)}
                    ratingHistory = {ratingHistory.filter(event => event.PlayerID === selectedPlayerObject.ID)}
                    onClose={() => setSelectedPlayerObject(null)}
                    timePeriod = {timePeriod}
                    setTimePeriod={setTimePeriod}
                    />
            )}
        </div>
        </>
    );
}

export default Leaderboard;