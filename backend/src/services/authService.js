//서비스(로그인,회원조회,회원생성,jwt발급)
import { verifyGoogle, verifyKakao, verifyNaver } from "./oauthService.js";
import prisma from "../config/prisma.js";
import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { hashToken } from "../utils/hash.js";

// const prisma = require("../config/prisma");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

export const register = async (data) => {
  await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: data.password,
    },
  });
};

export const oauthLogin = async (body, meta) => {
  const { provider, token, code, state } = body;
  switch (provider) {
    case "google":
      return await googleLogin(token, meta);
    case "kakao":
      return await kakaoLogin(code, meta);
    case "naver":
      return await naverLogin(code, state, meta);

    default:
      throw new Error("지원하지 않는 로그인입니다.");
  }
};

/** Google 로그인 */
const googleLogin = async (token, meta = {}) => {
  //1.Google 검증
  const profile = await verifyGoogle(token);
  // console.log("구글토큰:? ", profile);
  return await loginWithProfile(profile, meta);
};

/** Kakao 로그인 */
const kakaoLogin = async (token, meta = {}) => {
  //1.Kakao 검증
  const profile = await verifyKakao(token);
  return await loginWithProfile(profile, meta);
};

/** Naver 로그인 */
const naverLogin = async (code, state, meta = {}) => {
  //1.Naver 검증
  const profile = await verifyNaver(code, state);
  return await loginWithProfile(profile, meta);
};

// 기존 loginWithProfile 안에 있던 "토큰 발급 + DB 저장" 부분을 함수로 분리
const issueTokenPair = async (user, meta = {}) => {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  //14일 만료
  const refreshTokenExpiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  // DB저장 — upsert → create (기기마다 새 row)
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshTokenExpiresAt,
      userAgent: meta.userAgent, //기기 정보
      ip: meta.ip,
    },
  });

  return { accessToken, refreshToken };
};

/**
 * provider 공통: 정규화된 프로필 → 회원 조회/생성 → JWT 발급 → refresh 저장
 */
const loginWithProfile = async (profile, meta = {}) => {
  //2.회원 조회
  let user = await prisma.user.findUnique({
    where: {
      provider_providerId: {
        provider: profile.provider,
        providerId: profile.providerId,
      },
    },
  });

  //3.회원 없으면 생성
  if (!user) {
    user = await prisma.user.create({
      data: {
        provider: profile.provider,
        providerId: profile.providerId,
        email: profile.email,
        name: profile.name,
        image: profile.image,
      },
    });
  }

  //4.JWT
  const { accessToken, refreshToken } = await issueTokenPair(user, meta);

  return { success: true, accessToken, refreshToken, user };
};

// 신규: 확장 전용 토큰 발급 (이미 로그인된 유저 대상)
export const extensionLogin = async (userId, meta = {}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("사용자를 찾을 수 없습니다.");

  const { accessToken, refreshToken } = await issueTokenPair(user, meta);
  return { accessToken, refreshToken, user };
};

export const refreshAccessToken = async (refreshToken, meta = {}) => {
  if (!refreshToken) {
    throw new Error("RefreshToken이 없습니다.");
  }
  // 1. JWT 검증 (서명+만료)
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new Error("유효하지 않은 RefreshToken입니다.");
  }

  // 2. 해시로 DB 조회 (해당 기기의 row 특정)
  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
  });

  if (!stored) {
    // 로그아웃됨 / rotation으로 폐기됨 / 탈취된 옛 토큰
    throw new Error("RefreshToken이 존재하지 않습니다.");
  }

  // 3. 만료 확인 (만료된 row는 정리)
  if (stored.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new Error("RefreshToken이 만료되었습니다.");
  }

  // 4. User 조회
  const user = await prisma.user.findUnique({ where: { id: payload.id } });

  if (!user) {
    throw new Error("사용자를 찾을 수 없습니다.");
  }

  // 5. Rotation: 새 토큰 발급 + 같은 row 갱신
  const accessToken = createAccessToken(user);
  const newRefreshToken = createRefreshToken(user);
  const newExpiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.update({
    where: { id: stored.id }, // 기기 row 유지 (userAgent/ip 보존)
    data: {
      tokenHash: hashToken(newRefreshToken), // 해시 교체 → 옛것 폐기
      expiresAt: newExpiresAt, // 만료 갱신 (sliding: 쓸 때마다 14일 연장)
      userAgent: meta.userAgent ?? stored.userAgent,
      ip: meta.ip ?? stored.ip,
    },
  });

  return { accessToken, refreshToken: newRefreshToken }; // ← rotation: 새 refreshToken도 반환
};

//middleware 검증
export const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      provider: true,
      role: true,
      role: true,
      createdAt: true,
      // password는 select 안 함 → 응답에 노출 방지
    },
  });

  if (!user) {
    throw new Error("사용자를 찾을 수 없습니다.");
  }

  return user;
};

// 현재 기기만 로그아웃 (해당 refreshToken row 삭제)
export const logout = async (refreshToken) => {
  if (!refreshToken) return; // 이미 없으면 조용히 종료

  const tokenHash = hashToken(refreshToken);
  console.log("authService삭제할 토큰: ", tokenHash);
  await prisma.refreshToken.deleteMany({ where: { tokenHash } }); // deleteMany라 없어도 에러 안 남
};

// 모든 기기에서 로그아웃 (그 유저의 토큰 전부 삭제)
export const logoutAll = async (userId) => {
  await prisma.refreshToken.deleteMany({ where: { userId } });
};
