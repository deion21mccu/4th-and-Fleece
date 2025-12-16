// --- AUTOCOMPLETE LOGIC ---
function setupAutocomplete(inputId, listId, targetUlId) {
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);
    const targetUl = document.getElementById(targetUlId);

    input.addEventListener('input', function() {
        const val = this.value.toLowerCase();
        list.innerHTML = '';
        
        if (!val || val.length < 2) return; // Wait for 2 letters to avoid lag

        // Filter the GLOBAL window.nflPlayers list we fetched in players.js
        // We limit to top 10 matches to keep the dropdown neat
        const matches = window.nflPlayers
            .filter(p => p.searchString.includes(val))
            .slice(0, 10); 

        matches.forEach(player => {
            const item = document.createElement('div');
            // Display: "Patrick Mahomes (QB - KC)"
            item.innerHTML = `
                <span style="font-weight:bold; color:#fff;">${player.name}</span>
                <span style="font-size:0.8rem; color:#888; float:right;">${player.pos} - ${player.team}</span>
            `;
            
            item.addEventListener('click', function() {
                addPlayerToRoster(player, targetUl);
                input.value = '';
                list.innerHTML = '';
            });
            list.appendChild(item);
        });
    });

    // Close list if clicking outside
    document.addEventListener('click', function(e) {
        if (e.target !== input) list.innerHTML = '';
    });
}

function addPlayerToRoster(playerObj, ulElement) {
    const li = document.createElement('li');
    li.className = 'roster-item';
    // Store data attributes for the AI to read later
    li.setAttribute('data-name', playerObj.name);
    li.setAttribute('data-details', `${playerObj.pos} - ${playerObj.team}`);
    
    li.innerHTML = `
        <div style="display:flex; flex-direction:column;">
            <span style="font-weight:bold; font-size:1.1rem;">${playerObj.name}</span>
            <span style="font-size:0.8rem; color:#aaa;">${playerObj.pos} • ${playerObj.team}</span>
        </div>
        <i class="fas fa-trash" onclick="this.parentElement.remove()" style="cursor:pointer; color:#ef4444; padding:10px;"></i>
    `;
    ulElement.appendChild(li);
}

// Initialize listeners
setupAutocomplete('inputA', 'listA', 'selectedA');
setupAutocomplete('inputB', 'listB', 'selectedB');

// --- AI LOGIC ---
async function analyzeTrade() {
    // 1. Gather players from the DOM
    const getPlayers = (ulId) => {
        const items = document.querySelectorAll(`#${ulId} li`);
        return Array.from(items).map(li => {
            // We send "Name (Pos - Team)" to the AI so it knows exactly who it is
            return `${li.getAttribute('data-name')} (${li.getAttribute('data-details')})`;
        });
    };

    const sideA = getPlayers('selectedA');
    const sideB = getPlayers('selectedB');
    const resultDiv = document.getElementById('result');

    if (sideA.length === 0 || sideB.length === 0) {
        alert("Trade empty! Add players to both sides.");
        return;
    }

    // 2. Loading State
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
        <div class="trade-graphic" style="padding:40px; text-align:center; color:#888;">
            <h2 style="animation: blink 1s infinite; color: var(--brand-red);">ANALYZING PACKAGE...</h2>
            <p>CONSULTING THE REFS</p>
        </div>`;

    try {
const response = await fetch('/analyze-trade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sideA, sideB })
        });

        const data = await response.json();
        
        // Color Logic
        let isFair = (data.score >= 45 && data.score <= 55);
        let colorClass = isFair ? 'fair' : 'fleece'; 
        let colorHex = isFair ? '#3b82f6' : '#cc0000';

        // 3. Render Result
        resultDiv.innerHTML = `
            <div class="trade-graphic">
                <div class="trade-header">OFFICIAL TRADE REVIEW</div>
                
                <div class="trade-body">
                    <div class="trade-side">
                        <span class="side-label">Side A Receives</span>
                        ${sideA.map(p => `<div class="trade-player-name" style="font-size:1rem;">${p}</div>`).join('')}
                    </div>
                    
                    <div class="vs-circle">VS</div>
                    
                    <div class="trade-side">
                        <span class="side-label">Side B Receives</span>
                        ${sideB.map(p => `<div class="trade-player-name" style="font-size:1rem;">${p}</div>`).join('')}
                    </div>
                </div>

                <div class="verdict-banner">
                    <h2 class="verdict-title ${colorClass}">${data.verdict.toUpperCase()}</h2>
                    
                    <div class="score-bar">
                        <div class="score-fill" style="width:${data.score}%; background:${colorHex}; box-shadow: 0 0 15px ${colorHex};"></div>
                    </div>
                    <div style="font-family:'Oswald'; color:${colorHex};">FAIRNESS SCORE: ${data.score}/100</div>
                    
                    <p style="color:#ccc; margin-top:20px; line-height:1.6; border-top:1px solid #444; padding-top:15px;">
                        "${data.analysis}"
                    </p>
                </div>
            </div>
        `;

    } catch (error) {
        console.error(error);
        resultDiv.innerHTML = '<div class="card" style="color:red">Referee unavailable. Check server.</div>';
    }
}