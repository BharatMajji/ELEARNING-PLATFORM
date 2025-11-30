require("dotenv").config(); // Must be line 1
const express = require("express");
const { connection } = require("./db");
const { userRouter } = require("./routes/users.routes");
const { courseRoute } = require("./routes/courses.route");
const { videoRoute } = require("./routes/videos.route");

const cors = require('cors');
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/users", userRouter);
app.use("/courses", courseRoute);
app.use("/videos", videoRoute);

// Token Regeneration Route (Fixed)
app.get("/regenerateToken", (req, res) => {
  const rToken = req.headers.authorization?.split(" ")[1];

  try {
    // 1. Use process.env.JWT_SECRET instead of "ARIVU"
    const decoded = jwt.verify(rToken, process.env.JWT_SECRET);

    if (decoded) {
      // 2. Use process.env.JWT_SECRET instead of "arivu" (Consistency is key)
      const token = jwt.sign(
        { userId: decoded.userId, user: decoded.user },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );
      res.status(201).json({ msg: "token created", token });
    }
  } catch (err) {
    // 3. Added error handling so the server doesn't crash if token is invalid
    res.status(400).json({ msg: "Not a valid Refresh Token", error: err.message });
  }
});

// Home Route
app.get('/', (req, res) => {
  try {
    res.status(200).json({ message: "Welcome to SRM's Backend" });
  } catch (err) {
    res.status(400).json({ message: "Some Error Occurred. Please Refresh" });
  }
});

// Server Start (Fixed Port)
const PORT = process.env.PORT || 5000; // Capital 'PORT' matches standard .env files

app.listen(PORT, async () => {
  try {
    await connection;
    console.log(`Connected to DB`);
    console.log(`Connected to port ${PORT}`);
  } catch (error) {
    console.log(`Error: ${error}`);
  }
});