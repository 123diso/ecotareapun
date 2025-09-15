let socket = io("http://localhost:5050", { path: "/real-time" });

const connectionStatus = document.getElementById("connection-status");
const statusText = document.getElementById("status-text");
const playerIdElement = document.getElementById("player-id");
const waitingMessage = document.getElementById("waiting-message");
const gameContent = document.getElementById("game-content");
const resultText = document.getElementById("result-text");
const choicesDisplay = document.getElementById("choices-display");
const player1Choice = document.getElementById("player1-choice");
const player2Choice = document.getElementById("player2-choice");
const scorePlayer1 = document.getElementById("score-player1");
const scorePlayer2 = document.getElementById("score-player2");
const player1Status = document.getElementById("player1-status");
const player2Status = document.getElementById("player2-status");


let currentPlayer = null;
let playerChoice = null;
let gameActive = false;


const choiceEmojis = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️"
};

socket.on("connect", () => {
  console.log("Conectado al servidor");
  connectionStatus.className = "connection-status connected";
  statusText.textContent = "Conectado";
});

socket.on("disconnect", () => {
  console.log("Desconectado del servidor");
  connectionStatus.className = "connection-status disconnected";
  statusText.textContent = "Desconectado";
});


socket.on("player-assigned", (player) => {
  currentPlayer = player;
  playerIdElement.textContent = `Eres el ${player === "player1" ? "Jugador 1" : "Jugador 2"}`;
  
  if (currentPlayer) {
    document.querySelectorAll('.choice-btn').forEach(btn => {
      if (btn.parentElement.parentElement.querySelector('.player-title').textContent === 
          (currentPlayer === "player1" ? "Jugador 1" : "Jugador 2")) {
        btn.disabled = false;
        btn.addEventListener('click', handleChoice);
      }
    });
  }
});

socket.on("game-full", () => {
  alert("El juego está lleno. Solo pueden jugar 2 jugadores a la vez.");
});

socket.on("players-update", (players) => {
  if (players.player1) {
    player1Status.textContent = "Conectado";
  } else {
    player1Status.textContent = "Desconectado";
  }
  
  if (players.player2) {
    player2Status.textContent = "Conectado";
  } else {
    player2Status.textContent = "Desconectado";
  }
  
  if (players.player1 && players.player2) {
    waitingMessage.classList.add("hidden");
    gameContent.classList.remove("hidden");
    gameActive = true;
    resultText.textContent = "Elige tu jugada";
    choicesDisplay.classList.add("hidden");
  } else {
    gameContent.classList.add("hidden");
    waitingMessage.classList.remove("hidden");
    gameActive = false;
  }
});

socket.on("player-disconnected", () => {
  alert("El otro jugador se ha desconectado. El juego se reiniciará.");
});


socket.on("game-ready", () => {
  playerChoice = null;
  resultText.textContent = "Elige tu jugada";
  choicesDisplay.classList.add("hidden");
  
  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.classList.remove('selected');
    if (!btn.disabled) {
      btn.disabled = false;
    }
  });
});


socket.on("choice-made", (data) => {
  const { player, choice } = data;
  

  if (player === "player1") {
    document.querySelectorAll('.player-panel:first-child .choice-btn').forEach(btn => {
      btn.classList.remove('selected');
      if (btn.dataset.choice === choice) {
        btn.classList.add('selected');
        btn.disabled = true;
      }
    });
  } else {
    document.querySelectorAll('.player-panel:last-child .choice-btn').forEach(btn => {
      btn.classList.remove('selected');
      if (btn.dataset.choice === choice) {
        btn.classList.add('selected');
        btn.disabled = true;
      }
    });
  }
  
  if (player === currentPlayer) {
    document.querySelectorAll('.choice-btn').forEach(btn => {
      if (!btn.classList.contains('selected')) {
        btn.disabled = true;
      }
    });
  }
});


socket.on("game-result", (result) => {

  player1Choice.textContent = choiceEmojis[result.player1Choice];
  player2Choice.textContent = choiceEmojis[result.player2Choice];
  choicesDisplay.classList.remove("hidden");
  

  resultText.textContent = result.result;
  
  if (result.winner === "player1") {
    document.querySelector('.player-panel:first-child').classList.add('pulse');
  } else if (result.winner === "player2") {
    document.querySelector('.player-panel:last-child').classList.add('pulse');
  }
});

socket.on("scores-update", (scores) => {
  scorePlayer1.textContent = scores.player1;
  scorePlayer2.textContent = scores.player2;
});


socket.on("next-round", () => {

  document.querySelectorAll('.player-panel').forEach(panel => {
    panel.classList.remove('pulse');
  });
  

  playerChoice = null;
  resultText.textContent = "Elige tu jugada";
  choicesDisplay.classList.add("hidden");

  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.classList.remove('selected');
    if (btn.parentElement.parentElement.querySelector('.player-title').textContent === 
        (currentPlayer === "player1" ? "Jugador 1" : "Jugador 2")) {
      btn.disabled = false;
    } else {
      btn.disabled = true;
    }
  });
});


function handleChoice(e) {
  if (!gameActive || !currentPlayer) return;
  
  const choice = e.target.dataset.choice;
  playerChoice = choice;
  

  e.target.classList.add('selected');
  

  document.querySelectorAll('.choice-btn').forEach(btn => {
    if (btn !== e.target) {
      btn.disabled = true;
    }
  });
  

  socket.emit("player-choice", {
    player: currentPlayer,
    choice: choice
  });
}