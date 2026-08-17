export const csrfProtect = (req, res, next) => {
  console.log(
    "[csrf] cookie:",
    req.cookies.csrfToken,
    "| header:",
    req.headers["x-csrf-token"],
  );
  const cookieToken = req.cookies.csrfToken;
  const headerToken = req.headers["x-csrf-token"];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res
      .status(403)
      .json({ success: false, message: "CSRF 토큰이 유효하지 않습니다." });
  }
  next();
};
