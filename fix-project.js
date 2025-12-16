const fs = require('fs');
const path = require('path');

// 1. Create necessary folders if they don't exist
const dirs = ['css', 'js'];
dirs.forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
});

// 2. Move files to the right place
const moves = [
    { src: 'style.css', dest: 'css/style.css' },
    { src: 'main.js', dest: 'js/main.js' },
    { src: 'analyzer.js', dest: 'js/analyzer.js' },
    { src: 'players.js', dest: 'js/players.js' },
    { src: 'game.js', dest: 'js/game.js' }
];

moves.forEach(move => {
    if (fs.existsSync(move.src)) {
        fs.renameSync(move.src, move.dest);
        console.log(`✅ Moved ${move.src} to ${move.dest}`);
    } else if (fs.existsSync(move.dest)) {
        console.log(`👍 ${move.dest} is already in the right place.`);
    } else {
        console.log(`⚠️ Could not find ${move.src}. Make sure you created it!`);
    }
});

console.log("\nFolder structure fixed! Please restart your server.");