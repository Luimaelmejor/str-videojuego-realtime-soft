const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const gameState = {
    players: {},
    trafficLight: 'red'
};

const lightSequence = ['red', 'green', 'yellow'];
const lightDurations = { red: 4000, green: 4000, yellow: 2000 }; 
let currentLightIndex = 0;

function changeTrafficLight() {
    gameState.trafficLight = lightSequence[currentLightIndex];
    io.emit('stateUpdate', gameState); 

    setTimeout(() => {
        currentLightIndex = (currentLightIndex + 1) % lightSequence.length;
        changeTrafficLight();
    }, lightDurations[gameState.trafficLight]);
}

changeTrafficLight();

const playerColors = ['red', 'green', 'yellow'];

io.on('connection', (socket) => {
    console.log('Un jugador se ha conectado:', socket.id);

    const randomColor = playerColors[Math.floor(Math.random() * playerColors.length)];
    gameState.players[socket.id] = { x: 400, y: 300, color: randomColor };

    socket.on('playerInput', (input) => {
        const player = gameState.players[socket.id];
        if (!player) return;

        if (player.color === gameState.trafficLight) {
            const speed = 5;
            if (input.up) player.y -= speed;
            if (input.down) player.y += speed;
            if (input.left) player.x -= speed;
            if (input.right) player.x += speed;
            
            player.x = Math.max(15, Math.min(800 - 15, player.x));
            player.y = Math.max(15, Math.min(600 - 15, player.y));
        }
    });

    socket.on('disconnect', () => {
        console.log('Jugador desconectado:', socket.id);
        delete gameState.players[socket.id];
    });
});

setInterval(() => {
    io.emit('stateUpdate', gameState);
}, 1000 / 30); 

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor STR corriendo en http://localhost:${PORT}`);
});