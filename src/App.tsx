import { RouterProvider } from "react-router-dom";
import { useEffect } from "react";
import "./index.css";
import { router } from "./routes";

const App = () => {

  useEffect(() => {
    const ping = () => {
      fetch(import.meta.env.VITE_API_URL + "/api/health")
        .catch(() => {});
    };

    ping(); // run immediately on app load

    const interval = setInterval(ping, 4 * 60 * 1000); // every 4 minutes

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen">
      <RouterProvider router={router} />
    </div>
  );
};

export default App;
