import fs from "node:fs/promises";
import Papa from "papaparse";

// player history available at  `https://www.ratingscentral.com/PlayerHistory.php?PlayerID=${playerID}&CSV_Output=Text`
// match history available at `https://www.ratingscentral.com/MatchList.php?PlayerName=&MinRating=&MaxRating=&MinDate=&MaxDate=&CSV_Output=Text&PlayerID=${playerID}`


function parseCSV(csv) {
    const results = Papa.parse(csv, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: "greedy"
    });

    if (results.errors.length > 0) {
        console.error(results.errors);
        throw new Error("Failed to parse CSV");
    }

    return results.data;
}


// fetch rating and match history for each player
async function getPlayerHistory(playerID) {
    const playerRatingHistory = await fetch(`https://www.ratingscentral.com/PlayerHistory.php?PlayerID=${playerID}&CSV_Output=Text`);
    const playerMatchHistory = await fetch(`https://www.ratingscentral.com/MatchList.php?PlayerName=&MinRating=&MaxRating=&MinDate=&MaxDate=&CSV_Output=Text&PlayerID=${playerID}`);

    const ratingCSV = await playerRatingHistory.text();
    const matchCSV = await playerMatchHistory.text();

    // parse the csv and add the playerID to each row since it is not included in the data
    const ratingsHistoryList = parseCSV(ratingCSV)
    const matchHistoryList = parseCSV(matchCSV)

    const ratingHistory = ratingsHistoryList.map(row => (
        {
            PlayerID: playerID,
            ...row
        }))
    // const matchHistory = matchHistoryList.map(row => (
    //     {
    //         PlayerID: playerID,
    //         EventID: row.EventID,
    //         EventDate: row.EventDate,
    //         //OpponentID: row.OpponentID, not including
    //         OpponentName: row.OpponentName,
    //         OpponentMean: row.OpponentMean,
    //         // OpponentStDev: row.OpponentStDev 
    //         // WonLost: row.WonLost 
    //         PointChange: row.PointChange,
    //         //MatchesPlayersPlayedInEvent: row.MatchesPlayersPlayedInEvent
    //         //Score: row.Score,
    //         PlayerMean: row.PlayerMean,
    //         PlayerStDev: row.PlayerStDev
    //         }))

        const matchHistory = matchHistoryList.map(row => (
        {
            PlayerID: playerID,
            ...row
            }))

    //console.log(ratingHistory);
    //     PlayerID: 162599,
    // EventID: 57275,
    // EventDate: '2025-09-22',
    // EventName: 'Edinburgh & Lothians League: Sep 22 - Sep 28 2025',
    // InitialMean: 850,
    // InitialStDev: 150,
    // PointChange: -69,
    // FinalMean: 781,
    // FinalStDev: 119
//   }


    //console.log(matchHistory);
//       {
//     PlayerID: 162599,
//     EventID: 57275,
//     EventDate: '2025-09-22',
//     OpponentID: 156412,
//     OpponentName: 'Jayalath, Jay',
//     OpponentMean: 980,
//     OpponentStDev: 52,
//     WonLost: 'L',
//     PointChange: -49,
//     MatchesPlayersPlayedInEvent: 1,
//     Score: '4,13,-10,4',
//     PlayerMean: 850,
//     PlayerStDev: 150
//   }

    return { ratingHistory, matchHistory };
}


const csv = await fs.readFile("./public/data/PlayerList.csv", "utf-8");
const players = parseCSV(csv); // list of all players that have ever been in the club
//   {
//     Name: 'Ho, Andrew',
//     ID: 139319,
//     Rating: 612,
//     StDev: 189,
//     PrimaryClub: 962,
//     City: null,
//     State: null,
//     Province: null,
//     PostalCode: null,
//     Country: 'SCO',
//     Deceased: null,
//     Sex: 'M',
//     Sport: 1,
//     USATT_ID: 0,
//     TTA_ID: 0,
//     LastPlayed: '2022-03-07',
//     LastEvent: 41856,
//     ITTF: 'N',
//     ITTF_ID: 0
//   },

// console.log(players);

const activePlayers = players.filter(player => player.LastPlayed >= "2026-09-01"); // filter players who have played since start of THIS semester
// console.log(`${activePlayers.length} active players.`); // 50

// arrays storing everyone's history
const allRatingHistory = [];
const allMatchHistory = []; 
const failedPlayers = []; // array to store players whose history isn't fetchable (guessing Christy will be, since the name is Chinese -> English)

for (const player of activePlayers) {
    try {
        console.log("Fetching history for player:", player.Name, "ID:", player.ID);
        // fetching the rating and match history for this player
        const { ratingHistory, matchHistory } = await getPlayerHistory(player.ID);
        // adding the data to our arrays
        allRatingHistory.push(...ratingHistory);
        allMatchHistory.push(...matchHistory);
        console.log(`Fetched ${player.Name}'s history`)

    } catch (error) {
        console.error(`Failed to fetch history for player ${player.Name} (ID: ${player.ID}):`, error);
        failedPlayers.push(player);
    }
}

// convert back to CSVs so we can easily read in frontend
const combinedRatingCSV = Papa.unparse(allRatingHistory)
const combinedMatchCSV = Papa.unparse(allMatchHistory)

// saving data as RatingHistory and MatchHistory
await fs.writeFile("./public/data/RatingHistory.csv", combinedRatingCSV, "utf-8")
await fs.writeFile("./public/data/MatchHistory.csv", combinedMatchCSV, "utf-8")
// success

