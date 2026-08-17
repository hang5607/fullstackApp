import express from "express";
import cors from "cors";
import mysql from "mysql2";
import dotenv from "dotenv";
import path from "path";
import authRoutes from "./routes/auth.js";
import spellcheckRoutes from "./routes/spellcheck.js";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";

const PORT = 4000;

const app = express();

dotenv.config();

const connection = mysql.createConnection(process.env.DATABASE_URL);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connection.connect((err) => {
  if (err) {
    console.error("Error connecting to MySQL database:", err);
    return;
  }
  console.log("연결완료!");
});

app.use(
  cors({
    origin: "http://localhost:5173", // 프론트 주소 (credentials 쓰면 "*" 불가)
    credentials: true, // 쿠키 전달 허용
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res, next) => {
  setImmediate(() => {
    next(new Error("에러 발생!!!!"));
  });
  //res.send("Hello World!!!!!!!");
});

//회원가입 인증
// app.use("/auth", require("./routes/auth"));

//구글등 사용자 인증 [회원가입 인증도 이거랑 다를게없음]
app.use("/auth", authRoutes);

//맞춤법 검사 프록시 (확장 → 백엔드 → nara-speller)
app.use("/spellcheck", spellcheckRoutes);

app.use((err, req, res, next) => {
  res.status(err.status || 500);
  res.send({ error: err.message || "서버에서 에러가 났습니다." });
});

//Test.jsx 테스트
// app.get("/api/test", (req, res) => {
//   console.log("정상동작!!!");
//   res.json({
//     message: "API 정상 동작",
//   });
// });

//console.log(path.join(__dirname, "../uploads"));
app.use(express.static(path.join(__dirname, "../uploads")));

app.listen(PORT, () => {
  console.log(`Server running at!!!! http://:${PORT}/`);
});
