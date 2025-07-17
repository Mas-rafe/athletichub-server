const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();

// Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fvalijd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const db = client.db("athleticdb");

    const usersCollection = db.collection("users");
    const eventsCollection = db.collection("events");
    const bookingsCollection = db.collection("bookings");

    // USERS POST Route
    app.post('/users', async (req, res) => {
      const user = req.body;
      console.log("Received user:", user); // debug

      const query = { email: user.email };
      const existingUser = await usersCollection.findOne(query);

      if (existingUser) {
        console.log("User already exists:", existingUser); // debug
        return res.send({ message: 'User already exists' });
      }

      const result = await usersCollection.insertOne(user);
      console.log("Inserted user:", result); // debug
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(" pinged successfully to connect MongoDB!");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Athletichub is testing');
});

app.listen(port, () => {
  console.log(` Athletic hub is running on port ${port}`);
});
