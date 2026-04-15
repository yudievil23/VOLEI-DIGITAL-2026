let state = {
    teams: JSON.parse(localStorage.getItem('volei_album_data')) || [],
    currentQuadraView: 'A'
};

function saveData() {
    localStorage.setItem('volei_album_data', JSON.stringify(state.teams));
    render();
    if(document.getElementById('telaoModal').style.display === 'flex') updateTelaoUI();
}

// --- LÓGICA DO ÁLBUM (CORE) ---

function addTeam(playerConfigs = []) {
    const playersPerTeam = parseInt(document.getElementById('playerCount').value);
    const teamSize = playerConfigs.length > 0 ? playerConfigs.length : playersPerTeam;
    
    const newTeam = {
        id: Date.now() + Math.random(),
        name: `TIME ${state.teams.length + 1}`,
        score: 0,
        isWinner: false,
        court: null,
        players: Array.from({ length: teamSize }, (_, i) => ({
            id: i,
            name: playerConfigs[i]?.name || "",
            gender: playerConfigs[i]?.gender || "masculino",
            photo: null,
            points: 0
        }))
    };
    state.teams.push(newTeam);
    saveData();
}

function deleteTeam(btn) {
    const card = btn.closest('.team-card');
    const index = state.teams.findIndex(t => t.id == card.dataset.id);
    state.teams.splice(index, 1);
    state.teams.forEach((t, i) => t.name = `TIME ${i + 1}`);
    saveData();
}

function updateScore(btn, val) {
    const id = btn.closest('.team-card').dataset.id;
    const team = state.teams.find(t => t.id == id);
    team.score = Math.max(0, team.score + val);
    saveData();
}

function resetScore(btn) {
    const id = btn.closest('.team-card').dataset.id;
    const team = state.teams.find(t => t.id == id);
    team.score = 0;
    saveData();
}

function markWinner(btn) {
    const id = btn.closest('.team-card').dataset.id;
    state.teams.forEach(t => {
        if (t.id == id) t.isWinner = !t.isWinner;
        else t.isWinner = false;
    });
    saveData();
}

function assignCourt(btn, court) {
    const id = btn.closest('.team-card').dataset.id;
    state.teams.forEach(t => {
        if (t.id == id) t.court = court;
        else if (court && t.court === court) t.court = null;
    });
    saveData();
}

function updatePlayerName(teamId, playerIdx, name) {
    const team = state.teams.find(t => t.id == teamId);
    team.players[playerIdx].name = name;
    localStorage.setItem('volei_album_data', JSON.stringify(state.teams));
}

function previewImage(input, teamId, playerIdx) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            const team = state.teams.find(t => t.id == teamId);
            team.players[playerIdx].photo = e.target.result;
            saveData();
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function deletePlayer(teamId, playerIdx) {
    const team = state.teams.find(t => t.id == teamId);
    team.players[playerIdx].name = "";
    team.players[playerIdx].photo = null;
    team.players[playerIdx].points = 0;
    saveData();
}

function drawTeamsBalanced() {
    const inputFem = document.getElementById('playerPoolFem').value;
    const inputMasc = document.getElementById('playerPoolMasc').value;
    const numTeams = parseInt(document.getElementById('numTeamsDraw').value);
    const femPerTeam = parseInt(document.getElementById('femPerTeam').value);
    const mascPerTeam = parseInt(document.getElementById('mascPerTeam').value);

    let namesFem = inputFem.split(/[,\n]/).map(n => n.trim()).filter(n => n !== "");
    let namesMasc = inputMasc.split(/[,\n]/).map(n => n.trim()).filter(n => n !== "");

    if (namesFem.length < (numTeams * femPerTeam)) {
        return alert(`Faltam jogadoras! Necessário: ${numTeams * femPerTeam}, Disponível: ${namesFem.length}`);
    }
    if (namesMasc.length < (numTeams * mascPerTeam)) {
        return alert(`Faltam jogadores! Necessário: ${numTeams * mascPerTeam}, Disponível: ${namesMasc.length}`);
    }

    namesFem.sort(() => Math.random() - 0.5);
    namesMasc.sort(() => Math.random() - 0.5);

    state.teams = [];
    
    for (let i = 0; i < numTeams; i++) {
        let teamPlayers = [];
        for (let f = 0; f < femPerTeam; f++) {
            teamPlayers.push({ name: namesFem.pop(), gender: "feminino" });
        }
        for (let m = 0; m < mascPerTeam; m++) {
            teamPlayers.push({ name: namesMasc.pop(), gender: "masculino" });
        }
        addTeam(teamPlayers);
    }
}

// --- LÓGICA DO TELÃO ---

function openTelao() {
    document.getElementById('mainInterface').style.display = 'none';
    document.getElementById('telaoModal').style.display = 'flex';
    updateTelaoUI();
}

function closeTelao() {
    document.getElementById('mainInterface').style.display = 'block';
    document.getElementById('telaoModal').style.display = 'none';
}

function setTelaoQuadra(q) {
    state.currentQuadraView = q;
    document.getElementById('btnQuadraA').className = q === 'A' ? "px-4 py-1 rounded-md text-sm font-bold bg-orange-600 text-black" : "px-4 py-1 rounded-md text-sm font-bold text-zinc-500";
    document.getElementById('btnQuadraB').className = q === 'B' ? "px-4 py-1 rounded-md text-sm font-bold bg-blue-600 text-white" : "px-4 py-1 rounded-md text-sm font-bold text-zinc-500";
    updateTelaoUI();
}

function updateTelaoUI() {
    const timeA = state.teams.find(t => t.court === 'A');
    const timeB = state.teams.find(t => t.court === 'B');
    renderTelaoSide('A', timeA);
    renderTelaoSide('B', timeB);
}

function renderTelaoSide(side, team) {
    const nameEl = document.getElementById(`telaoName${side}`);
    const labelEl = document.getElementById(`label${side}`);
    const scoreEl = document.getElementById(`score${side}`);
    const playersEl = document.getElementById(`telaoPlayers${side}`);
    const winBadge = document.getElementById(`winBadge${side}`);

    if (!team) {
        nameEl.innerText = "Vago";
        labelEl.innerText = "Vazio";
        scoreEl.innerText = "00";
        playersEl.innerHTML = "<p class='text-zinc-600 text-xs italic p-4'>Nenhum time atribuído a esta quadra no álbum.</p>";
        winBadge.classList.add('hidden');
        return;
    }

    nameEl.innerText = team.name;
    labelEl.innerText = team.name;
    scoreEl.innerText = team.score.toString().padStart(2, '0');
    team.isWinner ? winBadge.classList.remove('hidden') : winBadge.classList.add('hidden');

    playersEl.innerHTML = "";
    team.players.forEach((p, idx) => {
        const div = document.createElement('div');
        div.className = "player-card-telao p-2 rounded-xl flex items-center gap-3 cursor-pointer";
        div.onclick = () => addPointToPlayer(team.id, idx);
        
        const img = p.photo ? `<img src="${p.photo}" class="img-telao">` : `<div class="img-telao bg-zinc-800 flex items-center justify-center text-[0.6rem] text-zinc-600 font-bold uppercase">Sem Foto</div>`;
        const genderColor = p.gender === 'feminino' ? 'text-pink-500' : 'text-blue-500';
        
        div.innerHTML = `
            ${img}
            <div class="overflow-hidden">
                <div class="text-white font-bold text-sm truncate uppercase">${p.name || 'Jogador'}</div>
                <div class="flex items-center gap-2">
                     <div class="text-orange-500 font-tech text-lg leading-none">${p.points || 0} <span class="text-[0.6rem] text-zinc-500 font-sans tracking-normal">PTS</span></div>
                     <span class="${genderColor} text-[0.5rem] font-bold uppercase">${p.gender === 'feminino' ? 'FEM' : 'MASC'}</span>
                </div>
            </div>
        `;
        playersEl.appendChild(div);
    });
}

function addPointToPlayer(teamId, pIdx) {
    const team = state.teams.find(t => t.id == teamId);
    team.players[pIdx].points = (team.players[pIdx].points || 0) + 1;
    team.score += 1;
    saveData();
}

function changeTelaoScore(side, val) {
    const team = state.teams.find(t => t.court === side);
    if(team) {
        team.score = Math.max(0, team.score + val);
        saveData();
    }
}

function resetTelaoScores() {
    state.teams.forEach(t => {
        if(t.court) t.score = 0;
    });
    saveData();
}

function render() {
    const grid = document.getElementById('teamsGrid');
    grid.innerHTML = "";
    const template = document.getElementById('teamTemplate');

    const sorted = [...state.teams].sort((a, b) => {
        if (a.isWinner) return -1;
        if (b.isWinner) return 1;
        if (a.court && !b.court) return -1;
        return 0;
    });

    sorted.forEach(team => {
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.team-card');
        card.dataset.id = team.id;
        if (team.isWinner) card.classList.add('winner-card');
        
        clone.querySelector('.team-name').innerText = team.name;
        clone.querySelector('.score-value').innerText = team.score;

        if (team.court) {
            const badge = document.createElement('div');
            badge.className = `quadra-badge bg-quadra-${team.court.toLowerCase()}`;
            badge.innerText = `NA QUADRA ${team.court}`;
            clone.querySelector('.court-status').appendChild(badge);
            card.style.border = team.court === 'A' ? '2px solid #ff6600' : '2px solid #0088ff';
        }

        if (team.isWinner) {
            const btn = clone.querySelector('.win-btn');
            btn.innerText = "🏆 VENCEDOR";
            btn.classList.add('bg-orange-600', 'text-black');
        }

        const sGrid = clone.querySelector('.stickers-grid');
        team.players.forEach((p, idx) => {
            const slot = document.createElement('div');
            const genderBorder = p.gender === 'feminino' ? 'border-pink-900/50' : 'border-gray-700';
            slot.className = `aspect-[3/4] bg-black border ${genderBorder} rounded-md flex flex-col items-center justify-center cursor-pointer hover:border-orange-500 transition-all overflow-hidden relative group`;
            const img = p.photo ? `<img src="${p.photo}" class="absolute inset-0 w-full h-full object-cover">` : `<span class="text-gray-600 group-hover:text-orange-500 text-xl font-bold">+</span>`;
            
            slot.innerHTML = `
                <input type="file" accept="image/*" class="hidden" onchange="previewImage(this, ${team.id}, ${idx})">
                ${img}
                <div class="absolute bottom-0 w-full bg-black/70 p-1">
                    <input type="text" value="${p.name}" placeholder="Nome" class="w-full bg-transparent text-[0.6rem] text-center text-white outline-none" onchange="updatePlayerName(${team.id}, ${idx}, this.value)" onclick="event.stopPropagation()">
                    <div class="text-[0.4rem] text-center uppercase ${p.gender === 'feminino' ? 'text-pink-400' : 'text-blue-400'} font-bold">${p.gender}</div>
                </div>
                <button onclick="event.stopPropagation(); deletePlayer(${team.id}, ${idx})" class="absolute top-0 right-0 p-1 text-[0.5rem] bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity">X</button>
            `;
            slot.onclick = () => slot.querySelector('input').click();
            sGrid.appendChild(slot);
        });
        grid.appendChild(clone);
    });
}

window.addEventListener('keydown', e => { if(e.key === "Escape") closeTelao(); });
if (state.teams.length === 0) { addTeam(); addTeam(); } else { render(); }