const express = require("express");
const fs = require("fs");
const cors = require("cors");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public")); // Serve static files (HTML, CSS, JS)

const donorFile = "donors.json";

// ✅ Register donor - saves new donor to donors.json
app.post("/register", (req, res) => {
  const donor = req.body;

  fs.readFile(donorFile, "utf8", (err, data) => {
    let donors = [];
    if (!err && data) {
      try {
        donors = JSON.parse(data);
      } catch (e) {
        return res.status(500).json({ error: "Failed to parse donor file." });
      }
    }

    donors.push(donor);

    fs.writeFile(donorFile, JSON.stringify(donors, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Failed to save donor." });
      res.status(200).json({ message: "Donor registered successfully." });
    });
  });
});

// ✅ Blood Request - match by bloodType and pincode (FULLY FIXED)
app.post("/request", (req, res) => {
  const { bloodType, pincode } = req.body;

  console.log("🔍 Request received with:", { bloodType, pincode });

  if (!bloodType || !pincode) {
    return res.status(400).json({ error: "Missing bloodType or pincode." });
  }

  fs.readFile(donorFile, "utf8", (err, data) => {
    if (err || !data) return res.status(500).json({ error: "Could not read donor data." });

    try {
      const donors = JSON.parse(data);

      const matches = donors.filter((d, index) => {
        const donorBlood = (d.bloodType || "").trim().toLowerCase();
        const donorPin = ("" + d.pincode).trim(); // Convert to string safely

        const match =
          donorBlood === bloodType.trim().toLowerCase() &&
          donorPin === pincode.trim();

        if (!match) {
          console.log(`❌ Not matched [${index}]`, {
            donorBlood,
            donorPin,
            expectedBlood: bloodType.trim().toLowerCase(),
            expectedPin: pincode.trim()
          });
        } else {
          console.log(`✅ Matched [${index}] → ${d.name}`);
        }

        return match;
      });

      res.status(200).json({ matches });
    } catch (e) {
      res.status(500).json({ error: "Error processing donor data." });
    }
  });
});

// ✅ Update donor profile
app.put("/update", (req, res) => {
  const updated = req.body;

  fs.readFile(donorFile, "utf8", (err, data) => {
    if (err || !data) return res.status(500).json({ error: "Could not load donors.json" });

    let donors;
    try {
      donors = JSON.parse(data);
    } catch {
      return res.status(500).json({ error: "Invalid donors.json format" });
    }

    const index = donors.findIndex(d => d.name === updated.name);
    if (index === -1) return res.status(404).json({ error: "Donor not found" });

    donors[index] = updated;

    fs.writeFile(donorFile, JSON.stringify(donors, null, 2), err => {
      if (err) return res.status(500).json({ error: "Update failed" });
      res.status(200).json({ message: "Profile updated" });
    });
  });
});

// ✅ Get donor profile by name
app.get("/get-profile", (req, res) => {
  const name = req.query.name;
  if (!name) return res.status(400).json({ error: "Name is required" });

  fs.readFile(donorFile, "utf8", (err, data) => {
    if (err || !data) return res.status(500).json({ error: "Could not read donors.json" });

    try {
      const donors = JSON.parse(data);
      const donor = donors.find(d => d.name === name);
      if (!donor) return res.status(404).json({ error: "Donor not found" });
      res.status(200).json(donor);
    } catch {
      res.status(500).json({ error: "Error parsing donors.json" });
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});









