
const express = require('express');
const ejs = require('ejs');

const app = express();

// Set EJS as the template engine
app.set('view engine', 'ejs');

app.use(express.static('public'));

// Home route
app.get('/', function(req, res) {
    res.render('index');
});

app.get('/permutation', (req, res) => {
    res.render('permutation');
});

app.get('/pascal', (req, res) => {
    res.render('pascal');
});

app.get('/pigeonhole', (req, res) => {
    res.render('pigeonhole');
});

app.get('/inclusion', (req, res) => {
    res.render('inclusion');
});

// Start server
app.listen(3000, function() {
    console.log('CombiCount server is running on port 3000');
});
