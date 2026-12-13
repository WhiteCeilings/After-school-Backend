// load my secret settings from config.env
require("dotenv").config({ path: "./config.env" });

var express = require("express");
var cors = require("cors");
var path = require("path"); // builds folder paths, e.g. to the images folder

var app = express();

// let the front end (on GitHub Pages) talk to this server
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

// start the server (Render gives its own PORT, locally we use 3000)
var port = process.env.PORT || 3000;
app.listen(port, function() {
    console.log("App started on port " + port);
});