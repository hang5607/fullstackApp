import * as authService from "../services/authService.js";
import crypto from "crypto";

// refreshToken 쿠키 공통 옵션
const REFRESH_COOKIE = "refreshToken";
const refreshCookieOptions = {
  httpOnly: true, // JS에서 접근 불가(XSS 공격 방지)
  secure: false, // dev: http라 false / 배포(https): true
  sameSite: "lax", // 같은 site(localhost)라 lax로 충분
  maxAge: 14 * 24 * 60 * 60 * 1000, // 14일 (refreshToken 수명과 일치)
  path: "/",
};

// refresh 쿠키(HttpOnly) + csrf 쿠키(JS 읽기 가능) 함께 세팅
const setAuthCookies = (res, refreshToken) => {
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);

  const csrfToken = crypto.randomBytes(24).toString("hex");
  res.cookie("csrfToken", csrfToken, {
    httpOnly: false, // JS에서 접근 가능 ← JS가 읽어야 하므로 false (핵심)
    secure: false, // dev: http라 false / 배포(https): true
    sameSite: "lax", // 같은 site(localhost)라 lax로 충분
    maxAge: 14 * 24 * 60 * 60 * 1000, // 14일 (refreshToken 수명과 일치)
    path: "/",
  });
};

export const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return res.sendStatus(201).json(result);
  } catch (err) {
    next(err);
  }
};

//google인증등
export const oauthLogin = async (req, res) => {
  // console.log("받은 body:", req.body);
  try {
    const { provider } = req.body;
    //provider가 없으면 어떤 로그인(Google/카카오/네이버)인지 자체를 알 수 없다.
    // token이나 code는 어떤 provider인지에 따라 달라진다. (google은 token, kakao/naver는 보통 code)
    // 그래서 세부 검증은 auth.service.js에서 provider에 따라 처리하는 것이 역할 분리에 맞는다.
    if (!provider) {
      return res.status(400).json({
        success: false,
        message: "provider가 필요합니다.",
      });
    }

    const meta = {
      userAgent: req.headers["user-agent"],
      ip: req.ip,
      //나중에 배포 시 프록시(nginx) 뒤에 두면 app.set("trust proxy", 1)을 켜야 실제 IP가 잡힙니다
    };
    const result = await authService.oauthLogin(req.body, meta);

    // refresh + csrf 쿠키 함께
    setAuthCookies(res, result.refreshToken);

    // body엔 accessToken + user만 내려감 (refreshToken은 쿠키로 내려가므로 body에선 제거)
    return res.status(201).json({
      success: true,
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    console.error("Oauth Login Error : ", error);

    return res.status(500).json({ success: false, message: error.message });
  }
};

//확장프로그램 내 계정에 연결
export const extensionLogin = async (req, res) => {
  try {
    const meta = { userAgent: req.headers["user-agent"], ip: req.ip };
    const result = await authService.extensionLogin(req.user.id, meta);

    return res.status(201).json({
      success: true,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken, // 쿠키 아니라 body로 내려감 — 확장이 직접 저장/관리
      user: result.user,
    });
  } catch (error) {}
};

//새 refreshToken도 반환하고, meta 전달
export const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE]; //쿠키에서 가져오기
    // console.log("authController REFRESHTOKE: ", req.body);

    if (!refreshToken) {
      return res
        .status(401)
        .json({ success: false, message: "refreshToken이 없습니다." });
    }

    const meta = { userAgent: req.headers["user-agent"], ip: req.ip };
    const result = await authService.refreshAccessToken(refreshToken, meta);

    // rotation 시 csrf도 새로 발급
    setAuthCookies(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      accessToken: result.accessToken, // accessToken만 body로 내려감
    });
  } catch (error) {
    // 검증/조회 실패는 401 → 프론트가 "로그아웃 처리" 판단
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

//middlware검증
export const me = async (req, res) => {
  try {
    // authenticate 미들웨어가 req.user 를 심어줌
    const user = await authService.getMe(req.user.id);

    res.set("Cache-Control", "no-store"); // 브라우저 캐싱 방지

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 현재 기기 로그아웃 (accessToken 만료됐어도 가능해야 하므로 비보호)
export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE];
    await authService.logout(refreshToken); // DB row 삭제
    res.clearCookie(REFRESH_COOKIE, { path: "/" }); // 쿠키 삭제
    return res
      .status(200)
      .json({ success: true, message: "로그아웃되었습니다." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 모든 기기 로그아웃 (내가 누군지 알아야 하므로 보호)
export const logoutAll = async (req, res) => {
  try {
    await authService.logoutAll(req.user.id); // authenticate가 심어준 값
    res.clearCookie(REFRESH_COOKIE, { path: "/" }); //현재 기기 쿠키 제거
    res.clearCookie("csrfToken", { path: "/" });
    return res.status(200).json({
      success: true,
      message: "모든 기기에서 로그아웃되었습니다.",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
