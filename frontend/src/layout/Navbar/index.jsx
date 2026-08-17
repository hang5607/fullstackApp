import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { persistor } from "./../../store/index";
import { logoutUser } from "../../store/thunkFunction";

// const Navbar = () => {
//   return <div>Navbar</div>;
// };

// export default Navbar;

const LogoutButton = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutHandler = async () => {
    // Redux 초기화

    await dispatch(logoutUser);

    // flush()는 메모리에 남아 있는 persist 작업을 먼저 디스크(localStorage)에 반영한 뒤, purge()가 삭제하도록 해준다.
    await persistor.flush();
    await persistor.purge();

    navigate("/login");
  };

  return <button onClick={logoutHandler}>로그아웃</button>;
};

export default LogoutButton;
