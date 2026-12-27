import "./../../styles/SearchBar.css";

function SearchBar( {searchPlayer, setSearchPlayer}) { // search bar component that takes in the item we're looking for and set to update it
    return (
        <input 
        type="text"
        placeholder = "Search for a player..."
        value={searchPlayer}
        onChange = {(e) => setSearchPlayer(e.target.value)}
        />
    )

}

export default SearchBar;