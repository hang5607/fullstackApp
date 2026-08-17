import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { oauthLogin } from "../../store/thunkFunction";

const GoogleButton = () => {
  const dispatch = useDispatch();

  const handleGoogleLogin = async (credentialResponse) => {
    console.log("onSuccess 호출", credentialResponse);
    try {
      //google
      const result = await dispatch(
        oauthLogin({
          provider: "google",
          token: credentialResponse.credential,
        }),
      ).unwrap();

      console.log(result); //dispatch결과

      console.log("Google 로그인 성공");
    } catch (error) {
      console.log("Google 로그인 실패", error);
    }
  };

  return (
    <GoogleLogin
      useOneTap={false}
      ux_mode="popup"
      onSuccess={(res) => {
        console.log("SUCCESS", res);
        handleGoogleLogin(res);
      }}
      onError={() => {
        console.log("ERROR");
      }}
    />
  );
};

export default GoogleButton;

//   //카카오
//   dispatch(
//     oauthLogin({
//       provider: "kakao",
//       code,
//     }),
//   );

//   //네이버
//   dispatch(
//     oauthLogin({
//       provider: "naver",
//       code,
//     }),
//   );
