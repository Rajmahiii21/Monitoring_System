const router = require("express").Router();
const IP = require("../models/IP");

// ADD IP
router.post("/add", async (req, res) => {
  const ip = new IP({ ip: req.body.ip });
  await ip.save();
  res.json(ip);
});

// DELETE IP
router.delete("/:id", async (req, res) => {
  try {
    await IP.findByIdAndDelete(req.params.id);
    res.json({ message: "IP deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL
router.get("/", async (req, res) => {
  const ips = await IP.find();
  res.json(ips);
});

// UPDATE STATUS (called by Python)
router.post("/update", async (req, res) => {
  const { ip, status } = req.body;

  await IP.findOneAndUpdate(
    { ip },
    { status, lastChecked: new Date() }
  );

  res.send("Updated");
});

module.exports = router;