const tripsEndpoint = `http://localhost:${process.env.PORT || '3001'}/api/trips`;

const options = {
    method: 'GET',
    headers: {
        'Accept': 'application/json'
    }
};

// Keep the sample paragraph breaks. Handlebars escapes the text of each paragraph.
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
function displayTrip(trip) {
    const price = Number(trip.perPerson);
    return {
        ...trip,
        formattedPrice: Number.isFinite(price) ? currency.format(price) : null,
        paragraphs: String(trip.description || '').split(/<\/?p>/i)
            .map(text => text.trim()).filter(Boolean)
    };
}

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
                trips: json.map(displayTrip),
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
