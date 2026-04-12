import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import cors from "cors";

dotenv.config();
console.log("Geoapify key:", process.env.GEOAPIFY_KEY);

const app = express();
app.use(express.json());
app.use(cors());

// Test route - just to make sure server works
app.get("/", (req, res) => {
  res.json({ message: "Server is running!" });
});

// Events from Ticketmaster
app.get("/events", async (req, res) => {
  const { city } = req.query;
  const response = await fetch(
    `https://app.ticketmaster.com/discovery/v2/events.json?city=${city}&apikey=${process.env.TICKETMASTER_KEY}`
  );
  const data = await response.json();
  res.json(data._embedded?.events || []);
});

//Events from Geoapify
app.get("/places", async (req, res) => {
  const { city, category } = req.query;

  // Step 1: Get city place_id
  const geoRes = await fetch(
    `https://api.geoapify.com/v1/geocode/search?text=${city}&type=city&format=json&apiKey=${process.env.GEOAPIFY_KEY}`
  );
  const geoData = await geoRes.json();
  console.log("Geo data:", JSON.stringify(geoData));

  const placeId = geoData.results?.[0]?.place_id;

  if (!placeId) return res.json({ error: "City not found", geoData });

  // Step 2: Search places using place_id
  const placesRes = await fetch(
    `https://api.geoapify.com/v2/places?categories=${category}&filter=place:${placeId}&limit=20&apiKey=${process.env.GEOAPIFY_KEY}`
  );
  const placesData = await placesRes.json();
  res.json(placesData.features || []);
});

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});