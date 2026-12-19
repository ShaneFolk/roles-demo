// Express is the libray used to turn this into a web server
import express from "express";
// cors adds the headers that tell the browser which other sites may read our responses
import cors from "cors";
// App is the server. We attach the routes to it below
const app = express();

// Only the Vite dev site may call this API from a browser
app.use(cors({ origin: "http://localhost:5173" }));
// We set the APi/ backend to run on port 3000. Vite will use port 5173. This will keep from the two conflickting
const PORT = 3000;

// Endpoint #1: Its public so no token check here
app.get("/api/public/status", (req, res) => {
    // res.json sends a JS object back as JSON with the right header
    res.json({ station: "Carrow Deep", status: "systems online" });
});

// listening for requests
app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
});
