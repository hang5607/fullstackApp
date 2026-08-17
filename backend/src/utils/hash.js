//토큰을 hash
import crypto from "crypto";

// refreshToken(평문) → sha256 해시(hex). DB엔 이 값만 저장.
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
