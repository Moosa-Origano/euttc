import "./Leaderboard.css"

function PlayerProfile({ playerName, playerID, matchHistory, onClose }) {
    return (
        <div className="playerProfile">
            <button onClick={onClose}>Close</button>
            <h2>Player {playerID}: {playerName}</h2>

            <p>Matches played: {matchHistory.length}</p>
        </div>
    );
}

export default PlayerProfile;