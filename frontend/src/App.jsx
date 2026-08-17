import { Route, Routes } from "react-router-dom";
import "./App.css";
import LandingPage from "./pages/LandingPage/index";
import LoginPage from "./pages/LoginPage/index";
import RegisterPage from "./pages/Registerpage/index";
import Navbar from "./layout/Navbar/index";
import Footer from "./layout/Footer/index";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import KaKaoCallback from "./pages/OAuth/KakaoCallback";
import NaverCallback from "./pages/OAuth/NaverCallback";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { initializeAuth } from "./store/thunkFunction";
// import Test from "./Test";

function Layout() {
  return (
    <div className="flex flex-col h-screen justify-between">
      <ToastContainer
        position="bottom-right"
        theme="light"
        pauseOnHover
        autoClose={1500}
      />
      <Navbar />
      <main className="mb-auto w-10/12 max-w-4xl mx-auto">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  const dispathch = useDispatch();
  const authInitialized = useSelector((state) => state.user.authInitialized);

  useEffect(() => {
    dispathch(initializeAuth()); // 앱 켜질 때 1회 쿠키로 로그인 복구
  }, [dispathch]);

  // 확인 끝날 때까지 대기 (로그인 상태 깜빡임 방지)
  if (!authInitialized) {
    return <div>로딩중...</div>;
  }

  return (
    <Routes>
      {/* <Route path="/test" element={<Test />} /> */}

      <Route path="/" element={<Layout />}>
        <Route index element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/oauth/kakao/callback" element={<KaKaoCallback />} />
        <Route path="/oauth/naver/callback" element={<NaverCallback />} />
      </Route>
    </Routes>
  );
}

export default App;
