import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { oauthLogin } from "../../store/thunkFunction";

const KaKaoCallback = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const calledRef = useRef(false); // 중복 실행 방지

  useEffect(() => {
    const code = searchParams.get("code");

    if (!code) {
      navigate("/login");
      return;
    }

    if (calledRef.current) return; // 이미 호출된 경우 실행하지 않음
    calledRef.current = true; // 호출되었음을 표시

    (async () => {
      try {
        const result = await dispatch(
          oauthLogin({ provider: "kakao", code }),
        ).unwrap();
        console.log("카카오 로그인 성공:", result);
        navigate("/"); // 메인으로
      } catch (e) {
        console.error("카카오 로그인 실패:", e);
        navigate("/login");
      }
    })();
  }, [dispatch, navigate, searchParams]);

  return <div>카카오 로그인 처리 중...</div>;
};

export default KaKaoCallback;
