import "./playerProfile.css"
// {
//     "Name": "Sheng, Yi",
//     "ID": 179181,
//     "Rating": 1754,
//     "StDev": 67,
//     "PrimaryClub": 962,
//     "City": null,
//     "State": null,
//     "Province": null,
//     "PostalCode": null,
//     "Country": "SCO",
//     "Deceased": null,
//     "Sex": "F",
//     "Sport": 1,
//     "USATT_ID": 0,
//     "TTA_ID": 0,
//     "LastPlayed": "2026-11-30",
//     "LastEvent": 64402,
//     "ITTF": "N",
//     "ITTF_ID": 0,
//     "rank": 1,
//     "wins": 10,
//     "losses": 6,
//     "winRate": "62.5"
// }

function PlayerProfile({ playerObject,  matchHistory, onClose }) {
    console.log(playerObject)

    // filtering for matches past 1st September this year
    const filteredMatchList = matchHistory.filter(match => match.EventDate >= "2026-09-01")
    // transforming each match into a list element
    const matchList = filteredMatchList.map((match, index) => 
        <li key={index}>
            <span className={`winLoss ${match.WonLost === "W" ? "win" : "loss"}`}>
                {match.WonLost}
            </span>

            <span className="opponentName">
                {match.OpponentName}
            </span>

            <span className={`eloChange ${match.PointChange >= 0 ? "win" : "loss"}`}>
                {match.PointChange > 0 ? "+" : ""}{match.PointChange}
            </span>
        </li>
    );

    return (
        <div className="playerProfile">
            <div className="topContainer">
                <div className="profileHeader">
                    <h3>Player Profile</h3>
                    <button className = "closeButton" onClick={onClose}>X</button>
                </div>

                <div className = "statsContainer">
                    <h1>{playerObject.Name}</h1>
                    <p className = "statName">Rating±SD</p>
                    <p className = "statName">Club Rank </p>
                    <p className = "statName">Winrate</p>
                    <p className = "statName">W - L</p>

                    <p className = "statValue">{playerObject.Rating}±{playerObject.StDev}</p>
                    <p className = "statValue">#{playerObject.rank}</p>
                    <p className = "statValue">{playerObject.winRate}%</p>
                    <p className = "statValue">{playerObject.wins}-{playerObject.losses}  </p>
                </div>
            </div>

            <div className = "graphContainer">
                Graph -

            </div>

            <div className = "matchListContainer">
                <h3>Match History</h3>
                <ul>
                    {matchList}
                </ul>
            </div>

        </div>
    );
}

export default PlayerProfile;
