import React, { useEffect, useState } from "react";
import { getEmployeeMonthlyAttendance } from "../utils/api";
export default function EmployeeDashboard() {

  const [attendance, setAttendance] = useState([]);
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    late: 0,
    ot: 0
  });

  useEffect(() => {
    loadAttendance();
  }, [month, year]);

  const formatDate = (d) => {
    if (!d) return "-";
    const date = new Date(d);
    if (isNaN(date)) return "-";
    return date.toLocaleDateString();
  };

 const loadAttendance = async () => {
  try {

    const empId = localStorage.getItem("userId");

    const { data } = await getEmployeeMonthlyAttendance(empId, month, year);

    const list = data?.attendance || [];

    // 🔹 Calculate summary
    const present = list.filter(a => a.status === "Present").length;
    const absent = list.filter(a => a.status === "Absent").length;
    const ot = list.reduce((t,a)=> t + (a.otHours || 0),0);

    setSummary({
      present,
      absent,
      late: 0,
      ot
    });

    // 🔹 Map table data
    const mapped = list.map(a => ({
      date: a.attendanceDate,
      status: a.status,
      late_hours: 0,
      ot_hours: a.otHours ?? 0
    }));

    setAttendance(mapped);

  } catch (error) {
    console.error("Dashboard Error:", error);
  }
};
  const styles = {

    container:{
      padding:"30px",
      background:"#f4f6f9",
      minHeight:"100vh"
    },

    title:{
      fontSize:"26px",
      fontWeight:"bold",
      marginBottom:"20px",
      color:"#333"
    },

    grid:{
      display:"grid",
      gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",
      gap:"20px",
      marginBottom:"25px"
    },

    card:{
      padding:"20px",
      borderRadius:"12px",
      color:"#fff",
      textAlign:"center",
      fontWeight:"bold",
      boxShadow:"0 4px 12px rgba(0,0,0,0.15)",
      transition:"0.3s"
    },

    filterBox:{
      display:"flex",
      gap:"10px",
      marginBottom:"20px"
    },

    select:{
      padding:"10px",
      borderRadius:"8px",
      border:"1px solid #ccc",
      background:"#fff",
      fontSize:"14px"
    },

    table:{
      width:"100%",
      borderCollapse:"collapse",
      background:"#fff",
      borderRadius:"12px",
      overflow:"hidden",
      boxShadow:"0 4px 12px rgba(0,0,0,0.15)"
    },

    th:{
      padding:"14px",
      background:"#f1f3f5",
      textAlign:"left",
      fontWeight:"bold"
    },

    td:{
      padding:"12px",
      borderBottom:"1px solid #eee"
    },

    statusBadge:{
      padding:"6px 14px",
      borderRadius:"20px",
      color:"#fff",
      fontSize:"12px",
      fontWeight:"bold"
    },

    lateBadge:{
      padding:"6px 12px",
      borderRadius:"6px",
      background:"#ff9800",
      color:"#fff",
      fontSize:"12px"
    },

    otBadge:{
      padding:"6px 12px",
      borderRadius:"6px",
      background:"#2196f3",
      color:"#fff",
      fontSize:"12px"
    },

    noData:{
      textAlign:"center",
      padding:"20px",
      color:"#888"
    }

  };

  const getStatusColor = (status) => {

  if(status === "Present") return "#4caf50";
  if(status === "Sunday") return "#9e9e9e";
  if(status === "Holiday") return "#673ab7";

  return "#f44336";

};

  return (

    <div style={styles.container}>

      <div style={styles.title}>
        Welcome {localStorage.getItem("username")}
      </div>

      {/* SUMMARY CARDS */}

      <div style={styles.grid}>

        <div style={{...styles.card,background:"#4caf50"}}>
          Present Days
          <h2>{summary.present}</h2>
        </div>

        <div style={{...styles.card,background:"#f44336"}}>
          Absent Days
          <h2>{summary.absent}</h2>
        </div>

        <div style={{...styles.card,background:"#ff9800"}}>
          Late Hours
          <h2>{summary.late}</h2>
        </div>

        <div style={{...styles.card,background:"#2196f3"}}>
          OT Hours
          <h2>{summary.ot}</h2>
        </div>

      </div>

      {/* FILTER */}

      <div style={styles.filterBox}>

        <select
          value={month}
          onChange={e=>setMonth(Number(e.target.value))}
          style={styles.select}
        >
          {[...Array(12)].map((_,i)=>(
            <option key={i+1} value={i+1}>
              {new Date(0,i).toLocaleString("default",{month:"long"})}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={e=>setYear(Number(e.target.value))}
          style={styles.select}
        >
          {Array.from({length:6},(_,i)=>{
            const y=new Date().getFullYear()-5+i;
            return(
              <option key={y} value={y}>{y}</option>
            )
          })}
        </select>

      </div>

      {/* TABLE */}

      <h3 style={{marginBottom:"10px"}}>Recent Attendance</h3>

      <table style={styles.table}>

        <thead>
          <tr>
            <th style={styles.th}>Date</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Late</th>
            <th style={styles.th}>OT</th>
          </tr>
        </thead>

        <tbody>

          {attendance.length===0 ?(

            <tr>
              <td colSpan="4" style={styles.noData}>
                No Attendance Found
              </td>
            </tr>

          ):(
            attendance.map((a,i)=>(

              <tr key={i}>

                <td style={styles.td}>
                  {formatDate(a.date)}
                </td>

                <td style={styles.td}>
                  <span
                    style={{
                      ...styles.statusBadge,
                      background:getStatusColor(a.status)
                    }}
                  >
                   {a.status || "Absent"}
                  </span>
                </td>

                <td style={styles.td}>
                  <span style={styles.lateBadge}>
                    {a.late_hours}h
                  </span>
                </td>

                <td style={styles.td}>
                  <span style={styles.otBadge}>
                    {a.ot_hours}h
                  </span>
                </td>

              </tr>

            ))
          )}

        </tbody>

      </table>

    </div>
  );
}