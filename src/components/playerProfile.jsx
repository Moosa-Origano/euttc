import PlayerGraph from "./playerGraph";
import "./../styles/playerProfile.css"
import { useState } from "react";

// playerObject:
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

// matchHistory
// {
//     "PlayerID": 162759,
//     "EventID": 64402,
//     "EventDate": "2026-11-30",
//     "OpponentID": 138569,
//     "OpponentName": "Hart, Alex",
//     "OpponentMean": 1528,
//     "OpponentStDev": 49,
//     "WonLost": "W",
//     "PointChange": 2,
//     "MatchesPlayersPlayedInEvent": 1,
//     "Score": "8,7,-11,2",
//     "PlayerMean": 1762,
//     "PlayerStDev": 56
// }

function PlayerProfile({ playerObject,  matchHistory, ratingHistory, onClose, timePeriod, setTimePeriod }) {
    //console.log(ratingHistory)
    const monthDictionary = {
        "01": "Jan",
        "02": "Feb",
        "03": "Mar",
        "04": "Apr",
        "05": "May",
        "06": "Jun",
        "07": "Jul",
        "08": "Aug",
        "09": "Sep",
        "10": "Oct",
        "11": "Nov",
        "12": "Dec"
    }


    // filtering for matches past 1st September this year if season check
    let filteredMatchList = []

    if (timePeriod === "season") {
    filteredMatchList = matchHistory.filter(match => match.EventDate >= "2026-09-01")
    }

    else {
        filteredMatchList = matchHistory
    }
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

    let reversedRatingHistory = []
    // filtering and mapping the rating history to only the data and rating 
    if (timePeriod === "season"){
         reversedRatingHistory = ratingHistory.filter(event => event.EventDate >= "2026-09-01").reverse()
    }

    else {
         reversedRatingHistory = [...ratingHistory].reverse()
    }
        const graphData = ([
        // {
        //     date: "Start",
        //     rating: reversedRatingHistory[0].InitialMean
        // }, 
        ...reversedRatingHistory.map(event => ({
        date: timePeriod === "season"
            ? `${event.EventDate.slice(-2)} ${monthDictionary[event.EventDate.slice(5, 7)]}`
            : `${monthDictionary[event.EventDate.slice(5, 7)]} ${event.EventDate.slice(2,4)}`,            
        rating: event.FinalMean
        }))])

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
                <PlayerGraph graphData = {graphData} timePeriod = {timePeriod}/>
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
