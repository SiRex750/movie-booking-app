// Simple search bar component
// Just a text input that tells parent component when user types

const SearchBar = ({ searchQuery, onSearchChange }) => {
  // When user types, tell parent component about the new text
  const handleChange = (e) => {
    onSearchChange(e.target.value);
  };

  return (
    <div className="search-bar">
      <input
        type="search"
        placeholder="Search movies by title, genre, or language..."
        value={searchQuery}
        onChange={handleChange}
        className="search-bar__input"
      />
      <span className="search-bar__icon">🔍</span>
    </div>
  );
};

export default SearchBar;

