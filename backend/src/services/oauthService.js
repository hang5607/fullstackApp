//"외부Oauth 업체하고만 통신(google,naver,kakao...)"
import { OAuth2Client } from "google-auth-library";
import axios from "axios";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Google ID Token 검증
 */
export const verifyGoogle = async (token) => {
  // console.log("oauthService ID: ", process.env.GOOGLE_CLIENT_ID);
  try {
    //토큰 진위여부
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    return {
      provider: "GOOGLE",
      providerId: payload.sub,
      email: payload.email,
      name: payload.name,
      image: payload.picture,
      emailVerified: payload.email_verified,
    };
  } catch (error) {
    console.error("=== GOOGLE VERIFY ERROR ===");
    console.error(error);
    throw error;
  }
};

/**
 * Kakao code 검증 (code → access_token 교환 → 프로필 조회)
 */
export const verifyKakao = async (code) => {
  // console.log("KAKAO KEY:", process.env.KAKAO_REST_API_KEY);
  try {
    // 1. code → access_token 교환
    const tokenRes = await axios.post(
      "https://kauth.kakao.com/oauth/token",
      null,
      {
        params: {
          grant_type: "authorization_code",
          client_id: process.env.KAKAO_REST_API_KEY,
          redirect_uri: process.env.KAKAO_REDIRECT_URI,
          code,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
        },
      },
    );

    const kakaoAccessToken = tokenRes.data.access_token;

    // 2. access_token → 프로필 조회
    const userRes = await axios.get("https://kapi.kakao.com/v2/user/me", {
      headers: {
        Authorization: `Bearer ${kakaoAccessToken}`,
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      },
    });

    const data = userRes.data;
    const account = data.kakao_account ?? {};
    const profile = account.profile ?? {};

    // 3. 정규화 (구글과 동일한 형태로 맞춤)
    return {
      provider: "KAKAO",
      providerId: String(data.id), // 카카오 id는 숫자 → String 변환
      email: account.email ?? null, // 카카오는 없을 수 있음
      name: (profile.nickname ?? "카카오사용자").slice(0, 20), // VarChar(20) 대비
      image: profile.profile_image_url ?? null,
    };
  } catch (error) {
    console.error("=== KAKAO VERIFY ERROR ===");
    console.error(error.response?.data ?? error);
    throw error;
  }
};

/**
 * Naver code 검증 (code+state → access_token 교환 → 프로필 조회)
 */

export const verifyNaver = async (code, state) => {
  try {
    // 1. code + state → access_token 교환 (client_secret 필수)
    const tokenRes = await axios.post(
      "https://nid.naver.com/oauth2.0/token",
      null,
      {
        params: {
          grant_type: "authorization_code",
          client_id: process.env.NAVER_CLIENT_ID,
          client_secret: process.env.NAVER_CLIENT_SECRET,
          code,
          state,
        },
      },
    );

    const naverAccessToken = tokenRes.data.access_token;

    // 2. access_token → 프로필 조회
    const userRes = await axios.get("https://openapi.naver.com/v1/nid/me", {
      headers: {
        Authorization: `Bearer ${naverAccessToken}`,
      },
    });

    const profile = userRes.data.response ?? {}; // naver는 response 안에 프로필이 들어있음

    // 3. 정규화 (구글/카카오와 동일한 형태)
    return {
      provider: "NAVER",
      providerId: String(profile.id), // naver id는 숫자 → String 변환
      email: profile.email ?? null,
      name: (profile.nickname ?? profile.name ?? "네이버사용자").slice(0, 20), // VarChar(20) 대비
      image: profile.profile_image ?? null,
    };
  } catch (error) {
    console.error("=== NAVER VERIFY ERROR ===");
    console.error(error.response?.data ?? error);
    throw error;
  }
};
