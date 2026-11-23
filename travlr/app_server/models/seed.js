const fs = require('fs');
const path = require('path');
const mongoose = require('./db');
const Trip = require('./travlr');

const seedDB = async () => {
  // Resolve from this file so the seed script can find the JSON from any directory.
  const dataPath = path.join(__dirname, '../../data/trips.json');
  const trips = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  if (!Array.isArray(trips) || trips.length === 0) {
    throw new Error('trips.json must contain a nonempty array of trips.');
  }

  // Check the replacement data before removing any existing trip documents.
  await Promise.all(trips.map(trip => new Trip(trip).validate()));
  await mongoose.connection.asPromise();
  await Trip.init();

  // As in the course guide, each run replaces the contents of travlr.trips.
  await Trip.deleteMany({});
  await Trip.insertMany(trips);

  // Retrieve the persisted documents through Mongoose and return JSON for inspection.
  const storedTrips = await Trip.find({}).sort({ code: 1 }).lean().exec();
  if (storedTrips.length !== trips.length) {
    throw new Error(`Expected ${trips.length} stored trips, found ${storedTrips.length}.`);
  }
  for (const expected of trips) {
    const actual = storedTrips.find(trip => trip.code === expected.code);
    if (!actual) throw new Error(`Stored trip is missing: ${expected.code}`);
    for (const field of Object.keys(expected)) {
      const matches = field === 'start'
        ? actual.start instanceof Date && actual.start.getTime() === new Date(expected.start).getTime()
        : actual[field] === expected[field];
      if (!matches) throw new Error(`Stored value does not match: ${expected.code}.${field}`);
    }
  }
  console.log(`Seeded and verified ${storedTrips.length} trips in travlr.trips.`);
  console.log(JSON.stringify(storedTrips, null, 2));
};

seedDB()
  .catch(err => {
    console.error('Database seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await mongoose.connection.close();
    } catch (err) {
      console.error('Could not close the database connection:', err.message);
      process.exitCode = 1;
    }
  });
