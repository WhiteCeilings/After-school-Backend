// LOGGER: print every request that comes into the server
app.use(function(request, response, next) {
    console.log("Incoming " + request.method + " request to " + request.url + " at " + new Date().toLocaleString());
    next(); // move on to the next middleware or route
});