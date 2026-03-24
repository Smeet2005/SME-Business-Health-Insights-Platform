import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function Insights() {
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

    // 🔥 find top expense category
    const expenseCategories = {};
    data
        .filter(d => d.type === "expense")
        .forEach(d => {
            expenseCategories[d.category] =
                (expenseCategories[d.category] || 0) + d.amount;
        });

    const topExpense =
        Object.keys(expenseCategories).length > 0
            ? Object.keys(expenseCategories).reduce((a, b) =>
                expenseCategories[a] > expenseCategories[b] ? a : b
            )
            : "N/A";

    return (
        <div className="page-container" style={{ display: "flex", flexDirection: "column", gap: "24px", alignItems: "center" }}>
            <h1 className="page-title" style={{ textAlign: "center", width: "100%" }}>📈 Insights</h1>

            <div className="info-card" style={{ marginTop: "0" }}>
                <h3>💰 Net Profit</h3>
                <p className="value-large" style={{ color: profit >= 0 ? "#4ade80" : "#f87171" }}>
                    ₹{profit}
                </p>
            </div>

            <div className="info-card">
                <h3>📌 Key Observations</h3>
                {profit > 0 ? (
                    <p style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <span style={{ color: "#4ade80" }}>✅</span> Business is profitable
                    </p>
                ) : (
                    <p style={{ display: "flex", gap: "8px", alignItems: "center", color: "#f87171" }}>
                        <span>❌</span> Business is in loss
                    </p>
                )}
                <p style={{ marginTop: "12px", color: "#cbd5e1" }}>
                    💸 Highest spending: <span style={{ color: "#f8fafc", fontWeight: "600", textTransform: "capitalize" }}>{topExpense}</span>
                </p>
            </div>

            <div className="info-card">
                <h3>💡 Suggestions</h3>
                {expenses > revenue && (
                    <p style={{ borderLeft: "3px solid #f87171", paddingLeft: "12px", margin: "8px 0" }}>
                        Reduce expenses immediately
                    </p>
                )}
                {topExpense === "marketing" && (
                    <p style={{ borderLeft: "3px solid #facc15", paddingLeft: "12px", margin: "8px 0" }}>
                        Optimize marketing spend
                    </p>
                )}
                {topExpense === "salary" && (
                    <p style={{ borderLeft: "3px solid #60a5fa", paddingLeft: "12px", margin: "8px 0" }}>
                        Review payroll efficiency
                    </p>
                )}
                {profit > 0 && (
                    <p style={{ borderLeft: "3px solid #4ade80", paddingLeft: "12px", margin: "8px 0" }}>
                        Consider reinvesting profits
                    </p>
                )}
            </div>
        </div>
    );
}

export default Insights;