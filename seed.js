// load my secret settings (username, password) from config.env
require("dotenv").config({ path: "./config.env" });

// get the MongoClient tool so I can connect to MongoDB
const { MongoClient } = require("mongodb");

// build my database address from the settings in config.env
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
            process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;

// create the connection to my database using that address
const client = new MongoClient(uri);

// =========================
// THE 10 LESSONS
// =========================
// subject, location, price, spaces and image file name (the number at the end is its position in the list)
const lessons = [
    { subject: "Maths",             location: "Acton",         price: 100, spaces: 5, image: "maths.jpg" },             // 0
    { subject: "Further Maths",     location: "Hammersmith",   price: 90,  spaces: 5, image: "further-maths.png" },     // 1
    { subject: "Biology",           location: "Hammersmith",   price: 95,  spaces: 5, image: "biology.png" },           // 2
    { subject: "Art",               location: "Golders Green", price: 80,  spaces: 5, image: "art.png" },               // 3
    { subject: "Physics",           location: "Southall",      price: 85,  spaces: 5, image: "physics.png" },           // 4
    { subject: "Psychology",        location: "Harrow",        price: 70,  spaces: 5, image: "psychology.png" },        // 5
    { subject: "Religious Studies", location: "Hendon",        price: 120, spaces: 5, image: "religious-studies.png" }, // 6
    { subject: "Economics",         location: "Harrow",        price: 75,  spaces: 5, image: "economics.png" },         // 7
    { subject: "History",           location: "Golders Green", price: 60,  spaces: 5, image: "history.png" },           // 8
    { subject: "Geography",         location: "Wembley",       price: 110, spaces: 5, image: "geography.png" }          // 9
];

// =========================
// FILL THE DATABASE
// =========================
// the function that fills the database (async so it can wait for MongoDB)
async function seed() {
    // try these steps; if anything fails, catch shows the error
    try {
        // connect to MongoDB Atlas and wait until it's done
        await client.connect();
        // choose my "afterschool" database
        const db = client.db("afterschool");

        // empty the collections
        await db.collection("lessons").deleteMany({});
        await db.collection("teachers").deleteMany({});
        await db.collection("orders").deleteMany({});

        // add the lessons; MongoDB gives each one a new _id
        const result = await db.collection("lessons").insertMany(lessons);
        const ids = result.insertedIds; // the new _id of each lesson, in the same order as the list (0 = Maths, 1 = Further Maths...)

        // add the teachers, each linked to the ids of the lessons they teach
        await db.collection("teachers").insertMany([
            { firstName: "Ahmed", lastName: "Ali",       lessonIDs: [ids[0].toString(), ids[1].toString(), ids[4].toString()] }, // Maths, Further Maths, Physics
            { firstName: "Maria", lastName: "Mostafa",   lessonIDs: [ids[3].toString(), ids[9].toString()] },                     // Art, Geography
            { firstName: "Silva", lastName: "David",     lessonIDs: [ids[2].toString(), ids[5].toString(), ids[6].toString()] }, // Biology, Psychology, Religious Studies
            { firstName: "Lucy",  lastName: "Hernandez", lessonIDs: [ids[7].toString(), ids[8].toString()] }                      // Economics, History
        ]);

        // show a message in the terminal when it's finished
        console.log("Database ready: 10 lessons, 4 teachers, 0 orders.");
    } catch (error) {
        console.log("Something went wrong:", error.message);
    } finally {
        // disconnect from MongoDB
        await client.close();
    }
}

// run the seed function
seed();