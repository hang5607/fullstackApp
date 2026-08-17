import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Authorization 헤더 존재 + Bearer 형식 확인
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "인증 토큰이 없습니다.",
    });
  }

  // 2. "Bearer xxx" 에서 토큰만 추출
  const token = authHeader.split(" ")[1];

  // 3. 검증
  try {
    const payload = verifyAccessToken(token); // { id, email, provider }
    req.user = payload; // 컨트롤러에서 req.user.id 사용
    next();
  } catch (err) {
    // 만료(TokenExpiredError) 또는 위조 → 401
    return res.status(401).json({
      success: false,
      message: "유효하지 않거나 만료된 토큰입니다.",
    });
  }
};
