const path = require('path');
const express = require('express');
const OS = require('os');
const bodyParser = require('body-parser');
const mongoose = require("mongoose");
const app = express();
const cors = require('cors');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '/')));
app.use(cors());

const fallbackPlanets = {
    1: { id: 1, name: "Mercury", description: "Closest planet to the Sun", image: "", velocity: "47.87 km/s", distance: "57.9 million km" },
    2: { id: 2, name: "Venus", description: "Second planet from the Sun", image: "", velocity: "35.02 km/s", distance: "108.2 million km" },
    3: { id: 3, name: "Earth", description: "Third planet from the Sun", image: "", velocity: "29.78 km/s", distance: "149.6 million km" },
    4: { id: 4, name: "Mars", description: "Fourth planet from the Sun", image: "", velocity: "24.07 km/s", distance: "227.9 million km" },
    5: { id: 5, name: "Jupiter", description: "Largest planet in the Solar System", image: "", velocity: "13.07 km/s", distance: "778.5 million km" },
    6: { id: 6, name: "Saturn", description: "Sixth planet from the Sun", image: "", velocity: "9.68 km/s", distance: "1.43 billion km" },
    7: { id: 7, name: "Uranus", description: "Seventh planet from the Sun", image: "", velocity: "6.80 km/s", distance: "2.87 billion km" },
    8: { id: 8, name: "Neptune", description: "Eighth planet from the Sun", image: "", velocity: "5.43 km/s", distance: "4.5 billion km" }
};

if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    }, function(err) {
        if (err) {
            console.log("error!! " + err);
        }
    });
}

var Schema = mongoose.Schema;

var dataSchema = new Schema({
    name: String,
    id: Number,
    description: String,
    image: String,
    velocity: String,
    distance: String
});
var planetModel = mongoose.model('planets', dataSchema);

app.post('/planet', function(req, res) {
    const rawId = (req.body && req.body.id !== undefined) ? req.body.id : req.body;
    const planetId = Number(rawId);

    if (mongoose.connection.readyState !== 1) {
        const planet = fallbackPlanets[planetId] || fallbackPlanets[1];
        return res.status(200).json(planet);
    }

    planetModel.findOne({
        id: planetId
    }, function(err, planetData) {
        if (err) {
            console.log("Error fetching planet data:", err);
            res.status(500).send("Error in Planet Data");
        } else {
            res.send(planetData);
        }
    });
});

app.get('/', async (req, res) => {
    res.sendFile(path.join(__dirname, '/', 'index.html'));
});

app.get('/os', function(req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.send({
        "os": OS.hostname(),
        "env": process.env.NODE_ENV
    });
});

app.get('/live', function(req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.send({
        "status": "live"
    });
});

app.get('/ready', function(req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.send({
        "status": "ready"
    });
});

app.listen(3000, () => {
    console.log("Server successfully running on port - 3000");
});

module.exports = app;
