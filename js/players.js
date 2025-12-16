// Global variable to store the fetched players
window.nflPlayers = [];

async function fetchPlayerDatabase() {
    const statusDiv = document.getElementById('db-status');
    if(statusDiv) statusDiv.innerHTML = '<span style="color:#eab308">Downloading NFL Database... (This happens once)</span>';

    try {
        // 1. Fetch the official Sleeper NFL player list (huge file)
        const response = await fetch('https://api.sleeper.app/v1/players/nfl');
        const data = await response.json();

        // 2. Filter for only Fantasy-Relevant players to speed up search
        // We only want active players in offensive positions
        const allowedPositions = ['QB', 'RB', 'WR', 'TE'];
        
        window.nflPlayers = Object.values(data).filter(player => {
            return (
                allowedPositions.includes(player.position) && // Must be offense
                player.team !== null &&                       // Must be on a team (excludes free agents usually)
                player.active === true                        // Must be active
            );
        }).map(p => ({
            name: p.full_name,
            pos: p.position,
            team: p.team || "FA",
            id: p.player_id,
            searchString: `${p.full_name.toLowerCase()} ${p.position.toLowerCase()} ${p.team ? p.team.toLowerCase() : ''}`
        }));

        // 3. Sort alphabetically
        window.nflPlayers.sort((a, b) => a.name.localeCompare(b.name));

        console.log(`Loaded ${window.nflPlayers.length} active players.`);
        if(statusDiv) statusDiv.innerHTML = '<span style="color:#22c55e">✓ Database Ready</span>';

        // Enable inputs now that data is ready
        document.getElementById('inputA').disabled = false;
        document.getElementById('inputB').disabled = false;
        document.getElementById('inputA').placeholder = "Search Player (e.g. Bijan)...";
        document.getElementById('inputB').placeholder = "Search Player...";

    } catch (error) {
        console.error("Failed to load player DB:", error);
        if(statusDiv) statusDiv.innerHTML = '<span style="color:#ef4444">Error loading database. Refresh page.</span>';
    }
}

// Start fetching immediately when script loads
fetchPlayerDatabase();