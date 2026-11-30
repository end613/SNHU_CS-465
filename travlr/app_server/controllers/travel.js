const tripsEndpoint = `http://localhost:${process.env.PORT || '3000'}/api/trips`;

const options = {
    method: 'GET',
    headers: {
        'Accept': 'application/json'
    }
};

// var fs = require('fs');
// var trips = JSON.parse(fs.readFileSync('./data/trips.json', 'utf8'));

/* GET travel view */
const travel = async function (req, res, next) {
    await fetch(tripsEndpoint, options)
        .then(response => {
            if (!response.ok) {
                throw new Error(
                    `Trip API request failed (${response.status}).`
                );
            }

            return response.json();
        })
        .then(json => {
            let message = null;

            if (!Array.isArray(json)) {
                message = 'API lookup error';
                json = [];
                res.status(500);
            } else if (json.length === 0) {
                message = 'No trips exist in our database!';
            }

            return res.render('travel', {
                title: 'Travlr Getaways',
                trips: json,
                message
            });
        })
        .catch(err => {
            return res.status(500).send(err.message);
        });
};

module.exports = {
    travel
};
