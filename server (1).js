const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);


app.use(express.static('public'));


const gameState = {
    players: {}
};

io.on('connection', (socket) => {
    console.log('Un jugador se ha conectado:', socket.id);

    
    gameState.players[socket.id] = { x: 400, y: 300, color: 'blue' };

    socket.on('playerInput', (input) => {
        const player = gameState.players[socket.id];
        if (!player) return;

      
        const speed = 5;
        if (input.up) player.y -= speed;
        if (input.down) player.y += speed;
        if (input.left) player.x -= speed;
        if (input.right) player.x += speed;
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