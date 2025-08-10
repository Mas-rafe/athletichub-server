const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion } = require('mongodb');
const { ObjectId } = require('mongodb');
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



        //GET API for events data
        app.get('/events', async (req, res) => {
            try {
                const creatorEmail = req.query.creator_email;
                let query = {};

                if (creatorEmail) {
                    query.creator_email = creatorEmail;
                }

                const events = await eventsCollection.find(query).toArray();
                res.send(events);
            } catch (error) {
                res.status(500).send({ error: 'Failed to fetch events' });
            }
        });


        // Add POST /events route here:::
        app.post('/events', async (req, res) => {
            const event = req.body;
            try {
                const result = await eventsCollection.insertOne(event);
                res.send(result);
            } catch (error) {
                res.status(500).send({ error: 'Failed to insert event' });
            }
        });



        // app.get('/events/:id', async (req, res) => {
        //     const { id } = req.params;
        //     try {
        //         const event = await eventsCollection.findOne({ _id: new ObjectId(id) });
        //         if (!event) {
        //             return res.status(404).send({ message: 'Event not found' });
        //         }
        //         res.send(event);
        //     } catch (error) {
        //         res.status(500).send({ message: 'Error fetching event', error });
        //     }
        // });

        // GET one event by id
        app.get('/events/:id', async (req, res) => {
            const id = req.params.id;
            try {
                const event = await eventsCollection.findOne({ _id: new ObjectId(id) });
                if (event) res.send(event);
                else res.status(404).send({ message: 'Not found' });
            } catch {
                res.status(500).send({ message: 'Server error' });
            }
        });

        app.put('/events/:id', async (req, res) => {
            const id = req.params.id;
            const updatedData = req.body;

            try {
                const result = await eventsCollection.updateOne(
                    { _id: new ObjectId(id) }, // ✅ Ensure ObjectId is used here
                    { $set: updatedData }
                );

                if (result.modifiedCount > 0) {
                    res.send({ success: true, message: 'Event updated successfully' });
                } else {
                    res.status(404).send({ success: false, message: 'Event not found or no changes made' });
                }
            } catch (error) {
                console.error('Error updating event:', error);
                res.status(500).send({ success: false, message: 'Internal Server Error', error });
            }
        });

        // Route to delete an event
        app.delete('/events/:id', async (req, res) => {
            const id = req.params.id;

            try {
                const result = await eventsCollection.deleteOne({ _id: new ObjectId(id) });

                if (result.deletedCount === 1) {
                    res.send({ success: true, message: 'Event deleted successfully' });
                } else {
                    res.status(404).send({ success: false, message: 'Event not found' });
                }
            } catch (err) {
                console.error('Error deleting event:', err);
                res.status(500).send({ success: false, message: 'Internal Server Error' });
            }
        });








        //POST api for bookings
        app.post('/bookings', async (req, res) => {
            const bookingData = req.body;
            try {
                const result = await bookingsCollection.insertOne(bookingData);
                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Error creating booking", error: err });
            }
        });

        //GET api for my bookings
        app.get('/bookings', async (req, res) => {
            const email = req.query.email;
            if (!email) return res.status(400).send({ message: 'Email required' });

            const bookings = await bookingsCollection.find({ user_email: email }).toArray();
            res.send(bookings);
        });




        // Check if the user has already booked this event
        app.get('/bookings/check', async (req, res) => {
            const { eventId, email } = req.query;

            try {
                const existing = await bookingsCollection.findOne({
                    event_id: eventId,
                    user_email: email,
                });

                if (existing) {
                    return res.send({ exists: true });
                } else {
                    return res.send({ exists: false });
                }
            } catch (error) {
                res.status(500).send({ message: "Error checking booking", error });
            }
        });
        app.delete('/bookings/:id', async (req, res) => {
            const id = req.params.id;
            try {
                const query = { _id: id };
                const result = await bookingsCollection.deleteOne(query);

                if (result.deletedCount === 1) {
                    res.send({ success: true, message: 'Booking deleted' });
                } else {
                    res.status(404).send({ success: false, message: 'Booking not found' });
                }
            } catch (err) {
                console.error('Error deleting booking:', err);
                res.status(500).send({ success: false, message: 'Internal Server Error', error: err.message });
            }
        });

      // USERS POST Route
        app.post('/users', async (req, res) => {
            const user = req.body;
            console.log("Received user:", user);

            const query = { email: user.email };
            const existingUser = await usersCollection.findOne(query);

            if (existingUser) {
                console.log("User already exists:", existingUser);
                return res.send({ message: 'User already exists' });
            }

            const result = await usersCollection.insertOne(user);
            console.log("Inserted user:", result);
            res.send(result);
        });




        // await client.db("admin").command({ ping: 1 });
        // console.log(" pinged successfully to connect MongoDB!");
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
