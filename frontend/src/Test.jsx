import axiosInstance from "./utils/axios";

const Test = () => {
  const testApi = async () => {
    try {
      const res = await axiosInstance.get("/api/test");
      console.log(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <button onClick={testApi}>API테스트</button>
    </div>
  );
};

export default Test;
