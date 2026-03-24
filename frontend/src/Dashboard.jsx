import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

function Dashboard() {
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

    // 📊 Prepare Data for Charts
    const expenseCategories = {};
    data
        .filter(d => d.type === "expense")
        .forEach(d => {
            expenseCategories[d.category] = (expenseCategories[d.category] || 0) + d.amount;
        });

    const expenseChartData = Object.keys(expenseCategories).map(key => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        amount: expenseCategories[key]
    }));

    const incomeByDate = {};
    data
        .filter(d => d.type === "income")
        .forEach(d => {
            const rawDate = d.date || d.created_at || "";
            let dateKey = "N/A";
            if (rawDate) {
                const dateObj = new Date(rawDate);
                dateKey = `${dateObj.getDate()} ${dateObj.toLocaleString('en-US', { month: 'short' })}`;
            }
            incomeByDate[dateKey] = (incomeByDate[dateKey] || 0) + d.amount;
        });

    const incomeChartData = Object.keys(incomeByDate).map(key => ({
        date: key,
        amount: incomeByDate[key]
    }));

    // Prepare Recent Transactions
    const recentTransactions = [...data].sort((a, b) => {
        const dateA = new Date(a.date || a.created_at || 0).getTime();
        const dateB = new Date(b.date || b.created_at || 0).getTime();
        return dateB - dateA;
    }).slice(0, 5);

    // Prepare Smart Insights
    const smartInsights = [];

    if (profit > 0) {
        smartInsights.push({ color: "#4ade80", text: "Business is profitable", icon: "✅" });
    }

    if (revenue > 0 && expenses > revenue * 0.7) {
        smartInsights.push({ color: "#f87171", text: "Expenses are high", icon: "⚠️" });
    }

    const topExpenseCategory = Object.keys(expenseCategories).length > 0
        ? Object.keys(expenseCategories).reduce((a, b) => expenseCategories[a] > expenseCategories[b] ? a : b)
        : null;

    if (topExpenseCategory) {
        smartInsights.push({ color: "#facc15", text: `Highest spending: ${topExpenseCategory.charAt(0).toUpperCase() + topExpenseCategory.slice(1)}`, icon: "💡" });
    }

    const sortedIncome = [...data].filter(d => d.type === "income").sort((a, b) => {
        return new Date(a.date || a.created_at || 0).getTime() - new Date(b.date || b.created_at || 0).getTime();
    });

    if (sortedIncome.length >= 2) {
        const firstHalf = sortedIncome.slice(0, Math.ceil(sortedIncome.length / 2));
        const secondHalf = sortedIncome.slice(Math.ceil(sortedIncome.length / 2));
        const firstAvg = firstHalf.reduce((sum, d) => sum + d.amount, 0) / (firstHalf.length || 1);
        const secondAvg = secondHalf.reduce((sum, d) => sum + d.amount, 0) / (secondHalf.length || 1);
        
        if (secondAvg > firstAvg) {
            smartInsights.push({ color: "#4ade80", text: "Revenue is growing", icon: "📈" });
        }
    }

    return (
        <div className="page-container" style={{ maxWidth: "1200px", padding: "30px 40px" }}>
            <div style={{ marginBottom: "32px", display: "flex", flexDirection: "column" }}>
                <p className="welcome-text" style={{ margin: "0 0 8px 0" }}>Welcome back 👋</p>
                <h1 className="dashboard-title-centered" style={{ margin: 0 }}>Overview</h1>
            </div>

            {/* Top Cards Row */}
            <div className="saas-grid-top">
                <div className="dashboard-card">
                    <h3>Revenue</h3>
                    <p>₹{revenue}</p>
                </div>
                <div className="dashboard-card">
                    <h3>Expenses</h3>
                    <p>₹{expenses}</p>
                </div>
                <div className="dashboard-card">
                    <h3>Profit</h3>
                    <p style={{ color: profit >= 0 ? "#4ade80" : "#f87171" }}>
                        ₹{profit}
                    </p>
                </div>
            </div>

            {/* Middle Row: Health Score & Income Trend */}
            <div className="saas-grid-middle">
                {/* Health Score */}
                <div className="info-card" style={{ maxWidth: "none", width: "100%", margin: 0, padding: "30px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <h3 style={{ color: "#94a3b8", marginBottom: "20px", fontSize: "1rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Health Score</h3>
                    <h2 style={{ fontSize: "3.5rem", margin: 0, fontWeight: "800", color: healthScore > 50 ? "#4ade80" : "#f87171" }}>
                        {healthScore}<span style={{ fontSize: "1.5rem", color: "#64748b" }}>/100</span>
                    </h2>
                    <div className="progress-bar-container" style={{ marginTop: "24px" }}>
                        <div 
                            className="progress-bar-fill" 
                            style={{ 
                                width: `${Math.max(0, Math.min(100, healthScore))}%`,
                                backgroundColor: healthScore > 60 ? "#4ade80" : healthScore > 30 ? "#facc15" : "#f87171"
                            }}
                        ></div>
                    </div>
                </div>

                {/* Line Chart Card */}
                <div className="info-card chart-card" style={{ maxWidth: "none", margin: 0 }}>
                    <h3 style={{ marginBottom: "24px", display: "block", color: "#e2e8f0" }}>📈 Income Trend</h3>
                    <div style={{ width: '100%', height: 260 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={incomeChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickMargin={12} />
                                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickMargin={12} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "rgba(255,255,255,0.05)", borderRadius: "12px", color: "#f8fafc", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" }} 
                                    itemStyle={{ color: "#4ade80", fontWeight: 600 }} 
                                />
                                <Line type="monotone" dataKey="amount" stroke="#4ade80" strokeWidth={3} dot={{ fill: "#4ade80", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, stroke: "rgba(74,222,128,0.3)", strokeWidth: 6 }} animationDuration={1000} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Third Row: Expenses Category Chart */}
            <div className="info-card chart-card" style={{ maxWidth: "none", width: "100%", margin: "0 0 24px 0" }}>
                <h3 style={{ marginBottom: "24px", color: "#e2e8f0" }}>📊 Expenses by Category</h3>
                <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={expenseChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickMargin={12} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickMargin={12} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: "#1e293b", borderColor: "rgba(255,255,255,0.05)", borderRadius: "12px", color: "#f8fafc", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" }} 
                                itemStyle={{ color: "#f87171", fontWeight: 600 }} 
                                cursor={{fill: "rgba(255,255,255,0.03)"}}
                            />
                            <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} animationDuration={1000} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Fourth Row: Recent Activity */}
            <div className="info-card" style={{ maxWidth: "none", width: "100%", margin: 0, padding: "24px", overflow: "hidden" }}>
                <h3 style={{ marginBottom: "20px", color: "#e2e8f0" }}>⏳ Recent Transactions</h3>
                <div style={{ width: "100%", overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", whiteSpace: "nowrap" }}>
                        <thead>
                            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#64748b", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                                <th style={{ padding: "12px 16px", fontWeight: "600" }}>Date</th>
                                <th style={{ padding: "12px 16px", fontWeight: "600" }}>Type</th>
                                <th style={{ padding: "12px 16px", fontWeight: "600" }}>Category</th>
                                <th style={{ padding: "12px 16px", fontWeight: "600", textAlign: "right" }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTransactions.map((tx, idx) => (
                                <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.2s" }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                                    <td style={{ padding: "16px", color: "#94a3b8", fontSize: "0.95rem" }}>
                                        {tx.date || tx.created_at ? new Date(tx.date || tx.created_at).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : "N/A"}
                                    </td>
                                    <td style={{ padding: "16px" }}>
                                        <span style={{ 
                                            background: tx.type === "income" ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)", 
                                            color: tx.type === "income" ? "#4ade80" : "#f87171", 
                                            padding: "6px 12px", 
                                            borderRadius: "20px", 
                                            fontSize: "0.8rem",
                                            fontWeight: "600",
                                            textTransform: "capitalize"
                                        }}>
                                            {tx.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: "16px", color: "#cbd5e1", textTransform: "capitalize", fontSize: "0.95rem" }}>
                                        {tx.category || "-"}
                                    </td>
                                    <td style={{ padding: "16px", textAlign: "right", fontWeight: "600", color: "#f8fafc", fontSize: "1.05rem" }}>
                                        {tx.type === "income" ? "+" : "-"}₹{tx.amount}
                                    </td>
                                </tr>
                            ))}
                            {recentTransactions.length === 0 && (
                                <tr>
                                    <td colSpan="4" style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>No recent activity</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Fifth Row: Smart Insights */}
            <div className="info-card" style={{ maxWidth: "none", width: "100%", margin: "24px 0 0 0", padding: "24px" }}>
                <h3 style={{ marginBottom: "20px", color: "#e2e8f0" }}>🧠 Smart Insights</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {smartInsights.map((insight, idx) => (
                        <div key={idx} style={{ 
                            display: "flex", 
                            alignItems: "center", 
                            gap: "12px", 
                            padding: "16px",
                            background: "rgba(255, 255, 255, 0.03)",
                            borderRadius: "12px",
                            borderLeft: `4px solid ${insight.color}`
                        }}>
                            <span style={{ fontSize: "1.5rem" }}>{insight.icon}</span>
                            <span style={{ fontSize: "1.1rem", color: "#f8fafc", fontWeight: "500" }}>{insight.text}</span>
                        </div>
                    ))}
                    {smartInsights.length === 0 && (
                        <p style={{ color: "#94a3b8", fontStyle: "italic", textAlign: "center", padding: "20px" }}>Not enough data to generate insights.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;