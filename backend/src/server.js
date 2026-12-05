
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to JobHunt API"
    });
});


const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`JobHunt server running on port ${PORT}`);
});
