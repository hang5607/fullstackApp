import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { oauthLogin } from "../../store/thunkFunction";

const NaverCallback = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const calledRef = useRef(false); // 중복 호출 방지를 위한 ref

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const savedState = sessionStorage.getItem("naver_state");

    console.log("돌아온 state:", state);
    console.log("저장된 state:", savedState); // ← 이게 null인지 확인

    if (!code) {
      navigate("/login");
      return;
    }

    // CSRF 검증: 보낸 state == 돌아온 state ?
    if (state !== savedState) {
      console.error("state 불일치 — CSRF 의심");
      navigate("/login");
      return;
    }

    if (calledRef.current) return;
    calledRef.current = true;

    (async () => {
      try {
        const result = await dispatch(
          oauthLogin({ provider: "naver", code, state }),
        ).unwrap();
        console.log("네이버 로그인 성공:", result);
        sessionStorage.removeItem("naver_state");
        navigate("/");
      } catch (e) {
        console.error("네이버 로그인 실패:", e);
        navigate("/login");
      }
    })();
  }, [dispatch, navigate, searchParams]);

  return <div>네이버 로그인 처리 중...</div>;
};

export default NaverCallback;
