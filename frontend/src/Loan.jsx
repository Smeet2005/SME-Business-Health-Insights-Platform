import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function Loan() {
    const [data, setData] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const { data, error } = await supabase
            .from("transactions")
            .select("*");

        if (error) console.log(error);
        else setData(data);
    }

    const revenue = data
        .filter(d => d.type === "income")
        .reduce((sum, d) => sum + d.amount, 0);

    const expenses = data
        .filter(d => d.type === "expense")
        .reduce((sum, d) => sum + d.amount, 0);

    const profit = revenue - expenses;

    const healthScore =
        revenue === 0 ? 0 : Math.round((profit / revenue) * 100);

    const eligible = healthScore > 60 && profit > 0;

    return (
        <div className="page-container" style={{ display: "flex", flexDirection: "column", gap: "24px", alignItems: "center" }}>
            <h1 className="page-title" style={{ textAlign: "center", width: "100%" }}>🏦 Loan Eligibility</h1>

            <div className="info-card" style={{ marginTop: "0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3>❤️ Health Score</h3>
                    <div style={{ 
                        background: healthScore > 60 ? "rgba(74, 222, 128, 0.2)" : (healthScore > 30 ? "rgba(250, 204, 21, 0.2)" : "rgba(248, 113, 113, 0.2)"), 
                        padding: "4px 12px", 
                        borderRadius: "20px",
                        color: healthScore > 60 ? "#4ade80" : (healthScore > 30 ? "#facc15" : "#f87171"),
                        fontWeight: "600"
                    }}>
                        {healthScore}/100
                    </div>
                </div>
                
                <div className="progress-bar-container" style={{ marginTop: "20px" }}>
                    <div 
                        className="progress-bar-fill" 
                        style={{ 
                            width: `${Math.max(0, Math.min(100, healthScore))}%`,
                            backgroundColor: healthScore > 60 ? "#4ade80" : healthScore > 30 ? "#facc15" : "#f87171"
                        }}
                    ></div>
                </div>
            </div>

            <div className="info-card" style={{ 
                borderLeft: eligible ? "4px solid #4ade80" : "4px solid #f87171",
                background: eligible ? "linear-gradient(145deg, #1e293b, rgba(74, 222, 128, 0.05))" : "linear-gradient(145deg, #1e293b, rgba(248, 113, 113, 0.05))"
            }}>
                <h3>📋 Eligibility Status</h3>
                <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                    {eligible ? (
                        <>
                            <div style={{ 
                                width: "40px", 
                                height: "40px", 
                                borderRadius: "50%", 
                                background: "rgba(74, 222, 128, 0.2)", 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center",
                                fontSize: "1.2rem"
                            }}>
                                ✅
                            </div>
                            <div>
                                <p style={{ color: "#4ade80", fontWeight: "700", fontSize: "1.2rem", margin: "0 0 4px 0" }}>Eligible for MSME Loan</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{ 
                                width: "40px", 
                                height: "40px", 
                                borderRadius: "50%", 
                                background: "rgba(248, 113, 113, 0.2)", 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center",
                                fontSize: "1.2rem"
                            }}>
                                ❌
                            </div>
                            <div>
                                <p style={{ color: "#f87171", fontWeight: "700", fontSize: "1.2rem", margin: "0 0 4px 0" }}>Not Eligible</p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Loan;