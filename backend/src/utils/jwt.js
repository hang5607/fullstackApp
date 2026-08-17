import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

export const createAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      provider: user.provider,
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );
};

export const createRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
    },
    JWT_REFRESH_SECRET,
    {
      expiresIn: "14d",
    },
  );
};

//[검증 함수] AccessToken 검증 → 나중에 인증 미들웨어에서 사용
export const verifyAccessToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

// RefreshToken 검증 → /auth/refresh 에서 사용
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, JWT_REFRESH_SECRET);
};
