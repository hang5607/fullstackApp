import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { oauthLogin } from "../../store/thunkFunction";
// import { useSelector } from "react-redux";

const LoginPage = () => {
  const dispatch = useDispatch();

  //User확인
  // const userState = useSelector((state) => state.user);
  // console.log(userState);

  //Google 로그인 성공 시 호출되는 함수
  const googleLogin = async (credentialResponse) => {
    // console.log("Success", credentialResponse);

    const result = await dispatch(
      oauthLogin({
        provider: "google",
        token: credentialResponse.credential,
      }),
    ).unwrap();

    console.log("JWToken확인: ", result);
  };

  // 카카오 인증 URL로 이동 (code 받으러 감)
  const handleKakaoLogin = () => {
    const url =
      `https://kauth.kakao.com/oauth/authorize` +
      `?client_id=${import.meta.env.VITE_KAKAO_REST_API_KEY}` +
      `&redirect_uri=${import.meta.env.VITE_KAKAO_REDIRECT_URI}` +
      `&response_type=code`;

    window.location.href = url; // 카카오 로그인 화면으로 이동
  };

  //Naver 인증
  const handleNaverLogin = () => {
    const state = crypto.randomUUID(); // CSRF 방지용 state 생성
    sessionStorage.setItem("naver_state", state); // 나중에 검증하려고 저장

    const url =
      `https://nid.naver.com/oauth2.0/authorize` +
      `?response_type=code` +
      `&client_id=${import.meta.env.VITE_NAVER_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(import.meta.env.VITE_NAVER_REDIRECT_URI)}` +
      `&state=${state}`;

    window.location.href = url; // 네이버 로그인 화면으로 이동
  };

  return (
    <div>
      <h2>로그인</h2>

      <GoogleLogin
        onSuccess={googleLogin}
        onError={() => {
          console.log("Google 로그인 실패");
        }}
      />
      <button onClick={handleKakaoLogin}>카카오 로그인</button>
      <br />
      <br />
      <button onClick={handleNaverLogin}>네이버 로그인</button>
    </div>
  );
};

export default LoginPage;
