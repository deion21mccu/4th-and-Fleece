// --- HELPER FUNCTIONS ---

// Wait for the player database (from players.js) to be ready
function waitForDB(callback) {
    if (window.nflPlayers && window.nflPlayers.length > 0) {
        callback();
    } else {
        setTimeout(() => waitForDB(callback), 100); // Check every 0.1s
    }
}

// Find player details by ID
function getPlayerByID(id) {
    const player = window.nflPlayers.find(p => p.id === id);
    return player || { name: "Unknown Player", pos: "N/A", team: "FA" };
}

// Create the HTML for a player card
function createCardHTML(rank, player, statValue, statLabel, trendColor) {
    const imgUrl = `https://sleepercdn.com/content/nfl/players/${player.id || player.player_id}.jpg`;
    const fallback = "https://sleepercdn.com/images/v2/icons/player_default.webp";
    
    // If no specific color is passed, use gold for rankings
    const colorStyle = trendColor ? `color:${trendColor}` : 'color:#fbbf24'; 

    return `
        <div class="card player-card">
            <div class="card-left">
                <span class="rank-num">${rank}</span>
                <img src="${imgUrl}" onerror="this.src='${fallback}'" class="player-headshot">
                <div class="player-info">
                    <div class="name">${player.name}</div>
                    <div class="meta">${player.pos} • ${player.team}</div>
                </div>
            </div>
            <div class="card-right">
                <div class="stat-value" style="${colorStyle}">${statValue}</div>
                <div class="stat-label">${statLabel}</div>
            </div>
        </div>
    `;
}

// --- PAGE 1: MARKET MOVERS (Risers & Fallers) ---
async function loadMoversPage() {
    console.log("Loading Movers Page...");
    const risersContainer = document.getElementById('risers-list');
    const fallersContainer = document.getElementById('fallers-list');

    if (!risersContainer || !fallersContainer) return;

    risersContainer.innerHTML = '<div class="loading-spinner">Scouting Risers...</div>';
    fallersContainer.innerHTML = '<div class="loading-spinner">Scouting Fallers...</div>';

    try {
        const [resAdd, resDrop] = await Promise.all([
            fetch('https://api.sleeper.app/v1/players/nfl/trending/add?limit=10'),
            fetch('https://api.sleeper.app/v1/players/nfl/trending/drop?limit=10')
        ]);

        const adds = await resAdd.json();
        const drops = await resDrop.json();

        waitForDB(() => {
            // Render Risers
            risersContainer.innerHTML = '';
            adds.forEach((item, index) => {
                const player = getPlayerByID(item.player_id);
                risersContainer.innerHTML += createCardHTML(index + 1, player, `+${item.count}`, "Adds", "var(--success)");
            });

            // Render Fallers
            fallersContainer.innerHTML = '';
            drops.forEach((item, index) => {
                const player = getPlayerByID(item.player_id);
                fallersContainer.innerHTML += createCardHTML(index + 1, player, `-${item.count}`, "Drops", "var(--brand-red)");
            });
        });

    } catch (error) {
        console.error("Movers Error:", error);
        risersContainer.innerHTML = 'Error loading data.';
    }
}

// --- PAGE 2: RANKINGS (Top 20) ---
function loadRankingsPage() {
    console.log("Loading Rankings Page...");
    const container = document.getElementById('top20-container');
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Calibrating Power Rankings...</div>';

    waitForDB(() => {
        container.innerHTML = '';
        
        // Simulating a "Top 20" list using stars from our local DB
        const superstars = [
            "Christian McCaffrey", "CeeDee Lamb", "Tyreek Hill", "Justin Jefferson", "Ja'Marr Chase",
            "Amon-Ra St. Brown", "Bijan Robinson", "Breece Hall", "Puka Nacua", "Garrett Wilson",
            "Saquon Barkley", "Jonathan Taylor", "Jahmyr Gibbs", "A.J. Brown", "Kyren Williams",
            "Travis Etienne", "Derrick Henry", "Isiah Pacheco", "Nico Collins", "Drake London"
        ];

        // Filter our full DB to find these specific guys
        const rankedPlayers = window.nflPlayers.filter(p => superstars.includes(p.name));

        // Sort them to match the superstars list order (conceptually)
        // For simplicity, we just take the first 20 found
        rankedPlayers.slice(0, 20).forEach((player, index) => {
            // Fake "Rating" score
            const rating = (99 - (index * 0.8)).toFixed(1);
            container.innerHTML += createCardHTML(index + 1, player, rating, "OVR Rating", null);
        });
    });
}

// --- AUTO-ROUTER (The Logic Fix) ---
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on based on the unique ID present
    if (document.getElementById('top20-container')) {
        loadRankingsPage();
    } else if (document.getElementById('risers-list')) {
        loadMoversPage();
    }
});