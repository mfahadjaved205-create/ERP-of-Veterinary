import { useEffect, useState } from "react";
import api from "./axios";

function ApiTest() {
  const [status, setStatus] = useState("Checking connection...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await api.get("/health");
        setStatus(response.data.message);
      } catch (error) {
        console.error("API Connection Error:", error);
        setStatus("Backend connection failed!");
      }
    };

    checkBackend();
  }, []);

  return (
    <div>
      <h2>Backend Connection Test</h2>
      <p>{status}</p>
    </div>
  );
}

export default ApiTest;
