import React from 'react';
import Game from './components/Game';
import './App.css';

function App() {
    return (
        <div className="app-container">
            <div className="info">
                <h2>Munchkin Card Game</h2>
                <p>Click cards to play them • Right-click to discard</p>
            </div>
            <Game />
        </div>
    );
}

export default App;
