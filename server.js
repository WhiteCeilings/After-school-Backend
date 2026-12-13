// load my secret settings from config.env
require("dotenv").config({ path: "./config.env" });

var express = require("express");
var cors = require("cors");
var path = require("path"); // builds folder paths, e.g. to the images folder

// connect to MongoDB Atlas 
const { MongoClient, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
            process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("afterschool");

var app = express();

// let the front end talk to this server
app.use(cors());

// read JSON sent in the body of POST and PUT requests
app.use(express.json());

// LOGGER: print every request that comes into the server
app.use(function(request, response, next) {
    console.log("Incoming " + request.method + " request to " + request.url + " at " + new Date().toLocaleString());
    next(); // move on to the next middleware or route
});

// IMAGES: /images/maths.jpg sends back maths.jpg from the images folder
var imagesPath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagesPath));

// if the image was not found above, send an error message instead
app.use("/images", function(request, response) {
    response.status(404).send("Sorry, the image " + request.url + " does not exist.");
});

// GET / : shows that the server is running
app.get("/", function(request, response) {
    response.send("After School Club server is running. Try /lessons");
});

// GET /lessons : sends back every lesson
app.get("/lessons", async function(request, response) {
    let collection = await db.collection("lessons");
    let results = await collection.find({}).toArray(); // {} means no filter, so get them all
    response.send(results);
});

// POST /orders : saves a new order in the orders collection
app.post("/orders", async function(request, response) {
    let collection = await db.collection("orders");
    let result = await collection.insertOne(request.body);
    console.log("New order: " + JSON.stringify(request.body));
    response.send(result);
});

// GET /orders : sends back every order
app.get("/orders", async function(request, response) {
    let collection = await db.collection("orders");
    let results = await collection.find({}).toArray();
    response.send(results);
});

// PUT /lessons/:id : changes any value of one lesson, e.g. { "spaces": 3 }
app.put("/lessons/:id", async function(request, response) {
    let collection = await db.collection("lessons");
    const query = { _id: new ObjectId(request.params.id) }; // which lesson
    const updates = { $set: request.body }; // what to change
    let result = await collection.updateOne(query, updates);
    console.log("Lesson updated: " + request.params.id);
    response.send(result);
});

// SEARCH
app.get("/search", async function(request, response) {
    let searchText = request.query.q;
    if (searchText === undefined) {
        searchText = "";
    }
    searchText = searchText.toLowerCase();

    let collection = await db.collection("lessons");
    let lessons = await collection.find({}).toArray();

    let results = [];
    for (let i = 0; i < lessons.length; i++) {
        let lesson = lessons[i];
        if (lesson.subject.toLowerCase().includes(searchText) ||
            lesson.location.toLowerCase().includes(searchText) ||
            lesson.price.toString().includes(searchText) ||
            lesson.spaces.toString().includes(searchText)) {
            results.push(lesson);
        }
    }
    response.send(results);
});

// TEACHERS: GET /teachers gives every teacher (first name, last name, lesson ids)
app.get("/teachers", async function(request, response) {
    let collection = await db.collection("teachers");
    let results = await collection.find({}).toArray();
    response.send(results);
});

// GET /teachers/:id/lessons : the lessons taught by one teacher
app.get("/teachers/:id/lessons", async function(request, response) {
    //find the teacher
    let teachers = await db.collection("teachers");
    let teacher = await teachers.findOne({ _id: new ObjectId(request.params.id) });
    if (teacher === null) {
        response.status(404).send("Sorry, that teacher does not exist.");
        return;
    }

    // get every lesson and keep the ones whose id is in the teacher's list
    let collection = await db.collection("lessons");
    let lessons = await collection.find({}).toArray();
    let results = [];
    for (let i = 0; i < lessons.length; i++) {
        if (teacher.lessonIDs.includes(lessons[i]._id.toString())) {
            results.push(lessons[i]);
        }
    }
    response.send(results);
});

// lessonid gives how many spaces of a lesson have been bought
app.get("/enrolment/:lessonid", async function(request, response) {
    let lessonID = request.params.lessonid;
    let collection = await db.collection("orders");
    let orders = await collection.find({}).toArray();

    let enrolment = 0;
    for (let i = 0; i < orders.length; i++) {
        let orderLessons = orders[i].lessons;
        if (orderLessons !== undefined) {     
            for (let j = 0; j < orderLessons.length; j++) {
                if (orderLessons[j].lessonID === lessonID) {
                    enrolment = enrolment + orderLessons[j].spaces;
                }
            }
        }
    }
    response.send({ lessonID: lessonID, enrolment: enrolment });
});

// anything else: 404 not found
app.use(function(request, response) {
    response.status(404).send("Sorry, that page does not exist.");
});

// start the server
var port = process.env.PORT || 3000;
app.listen(port, function() {
    console.log("App started on port " + port);
});