const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.static('public'));

app.get('/api/time', (req, res) => {
    const serverTime = new Date().toLocaleTimeString();
    res.json({ time: serverTime });
});

app.listen(PORT, () => {
    console.log(`Server running safely at http://localhost:${PORT}`);
});

