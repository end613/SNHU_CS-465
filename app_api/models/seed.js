require('dotenv').config();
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

  // Read the saved trips back from MongoDB.
  const storedTrips = await Trip.find({}).sort({ code: 1 }).lean().exec();

  console.log(`Retrieved ${storedTrips.length} trips from travlr.trips.`);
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
