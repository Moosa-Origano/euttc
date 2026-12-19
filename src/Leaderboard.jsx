function Leaderboard( { players }) {
    let rankingType = "rating"; // default ranking type is rating

    const sortedPlayers = [...players].sort((a, b) => b.Rating - a.Rating); // sort players by rating in descending order

    return (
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
                {sortedPlayers.map((player, index) => (
                    <tr key={player.ID}>
                        <td>{index + 1}</td>
                        <td>{player.Name}</td>
                        <td>{player.Rating}</td>
                        <td>{player.LastPlayed}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default Leaderboard;