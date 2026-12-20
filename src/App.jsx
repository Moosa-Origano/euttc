import { useState, useEffect } from "react";
import Papa from "papaparse";
import "./App.css";
import Leaderboard from "./Leaderboard.jsx";

function App() {
    const [players, setPlayers] = useState([]); // state to hold the player data, initialised to empty
    const [error, setError] = useState(null); 

    // useEffect hook to fetch player data from the CSV file when the component generates for the first time. Have empty dependency array so only runs once.
    useEffect(() => {
        async function fetchPlayers() {
            try {
                const response = await fetch("/data/PlayerList.csv");

                if (!response.ok) {
                    throw new Error("No player data found.");
                }

                const csv = await response.text();

                const results = Papa.parse(csv, {
                    header: true, // uses first CSV row as header
                    dynamicTyping: true, // converts number strings to numbers
                    skipEmptyLines: true // ignoring empty rows (shouldn't happen)
                }); 

                // papaparse returns an object withdata and errors. if errors exist throw error
                if (results.errors.length > 0) {
                    throw new Error("Could not parse player data, but players.csv file was found.");
                }

                setPlayers(results.data); // setting all player info in the club into state

            } catch (err) {
                setError(err.message);
            }
    
        }

        fetchPlayers();
    }, []);

    if (error) return <p>{error}</p>;
    //console.log(players);

    return (
        <main>
            <h1>EUTTC Leaderboard</h1>
            <button>Hello</button>
            {/* passing the player data to the Leaderboard component */}
            <Leaderboard players={players} /> 
        </main>
    );
}

export default App;