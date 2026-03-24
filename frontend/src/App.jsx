import { useState } from "react";
import Dashboard from "./Dashboard";
import Insights from "./Insights";
import Loan from "./Loan";

function App() {
  const [screen, setScreen] = useState("dashboard");

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>

      {/* SIDEBAR */}
      <div style={{
        width: "250px",
        background: "#0f172a",
        color: "white",
        padding: "30px 20px",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid #1e293b",
        boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
        zIndex: 10
      }}>
        <h2 style={{ marginBottom: "40px", fontSize: "1.5rem", fontWeight: "bold", paddingLeft: "16px", color: "#f8fafc" }}>
          SME Panel
        </h2>

        <div 
          className={`menu-item ${screen === "dashboard" ? "active" : ""}`} 
          onClick={() => setScreen("dashboard")}
        >
          <span style={{ fontSize: "1.2rem", width: "24px", textAlign: "center" }}>📊</span> Dashboard
        </div>

        <div 
          className={`menu-item ${screen === "insights" ? "active" : ""}`} 
          onClick={() => setScreen("insights")}
        >
          <span style={{ fontSize: "1.2rem", width: "24px", textAlign: "center" }}>📈</span> Insights
        </div>

        <div 
          className={`menu-item ${screen === "loan" ? "active" : ""}`} 
          onClick={() => setScreen("loan")}
        >
          <span style={{ fontSize: "1.2rem", width: "24px", textAlign: "center" }}>🏦</span> Loan
        </div>
      </div>

      {/* MAIN */}
      <div style={{
        flex: 1,
        background: "transparent",
        color: "white",
        overflowY: "auto"
      }}>
        {screen === "dashboard" && <Dashboard />}
        {screen === "insights" && <Insights />}
        {screen === "loan" && <Loan />}
      </div>
    </div>
  );
}

export default App;