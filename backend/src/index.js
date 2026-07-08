const express = require("express");
const PORT = 4000;
const path = require("path");
const app = express();
const cors = require("cors");
const mysql = require("mysql2");
const dotenv = require("dotenv");
dotenv.config();

const connection = mysql.createConnection(process.env.DATABASE_URL);

connection.connect((err) => {
  if (err) {
    console.error("Error connecting to MySQL database:", err);
    return;
  }
  console.log("연결완료!");
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res, next) => {
  setImmediate(() => {
    next(new Error("에러 발생!!!!"));
  });
  //res.send("Hello World!!!!!!!");
});

app.post("/", (req, res) => {
  console.log(req.body);
  res.json(req.body);
});

app.use((err, req, res, next) => {
  res.status(err.status || 500);
  res.send({ error: err.message || "서버에서 에러가 났습니다." });
});

//console.log(path.join(__dirname, "../uploads"));
app.use(express.static(path.join(__dirname, "../uploads")));

app.listen(PORT, () => {
  console.log(`Server running at!!!! http://:${PORT}/`);
});
