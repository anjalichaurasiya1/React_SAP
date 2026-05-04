import React, { useEffect, useState } from "react";
import "../examples/VendorMaster.css";
import {
  getUnitSerials
} from "../../utils/api";
export default function UnitSerialMaster() {
     const [activeTab, setActiveTab] = useState("form");
      const [list, setList] = useState([]);
      const [searchName, setSearchName] = useState("");
     const [isSaving, setIsSaving] = useState(false);
    const [unit, setUnit] = useState([]);
      const [form, setForm] = useState({
        unitId: 0,
        unit: "",
        phone: "",
        address: "",
        jobId: 0
      });
    
      // ================= LOAD =================
      useEffect(() => {
        loadUnits();
      }, []);
    
      const loadUnits = async () => {
  try {
    const res = await getUnitSerials();
    setUnit(res.data); // axios -> data inside data
  } catch (error) {
    console.error(error);
    alert("Failed to load units");
  }
};
    
      // ================= CHANGE =================
      const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
      };
    
    //   // ================= SAVE / UPDATE =================
    //   const handleSave = async () => {
    //     try {
    //         if (!form.unit || form.unit.trim() === "") {
    //       alert("Unit Name is required ❌");
    //       return;
    //     }
    //       setIsSaving(true);
    
    //       if (form.unitId === 0) {
    //         await saveUnit(form);
    //         alert("Saved successfully ✅");
    //       } else {
    //         await updateUnit(form);
    //         alert("Updated successfully ✅");
    //       }
    
    //       clearForm();
    //       loadUnits();
    //       setActiveTab("grid");
    //     }catch (err) {
    //   console.error("SAVE ERROR:", err);
    
    //   if (err.response) {
    //     alert(err.response.data?.message || `API Error: ${err.response.status}`);
    //   } else {
    //     alert("Network/Server error ❌");
    //   }
    // } finally {
    //       setIsSaving(false);
    //     }
    //   };
    
      // ================= EDIT =================
      const editRow = (row) => {
        setForm({
          unitId: row.unitId,
          unit: row.unit,
          phone: row.phone,
          address: row.address,
          jobId: row.jobId || 0
        });
    
        setActiveTab("form");
      };
    
      // ================= DELETE =================
    //   const deleteRow = async (id) => {
    //     if (!window.confirm("Are you sure to delete?")) return;
    
    //     try {
    //       await deleteUnit(id);
    //       alert("Deleted successfully 🗑️");
    //       loadUnits();
    //     } catch (err) {
    //       console.error(err);
    //       alert("Delete failed ❌");
    //     }
    //   };
    
      // ================= CLEAR =================
      const clearForm = () => {
        setForm({
          unitId: 0,
          unit: "",
          phone: "",
          address: "",
          jobId: 0
        });
      };
    
      // ================= SEARCH =================
      const filteredList = (list || []).filter((x) =>
      (x.unit || "")
        .toLowerCase()
        .includes((searchName || "").toLowerCase())
    );
return (
  <div className="vendor-container">
    <h2 className="page-title">Unit Master</h2>

    {/* ================= TABS ================= */}
    <div className="tab-header">
      <button
        className={activeTab === "form" ? "tab active" : "tab"}
        onClick={() => setActiveTab("form")}
      >
        Add / Edit
      </button>

      <button
        className={activeTab === "grid" ? "tab active" : "tab"}
        onClick={() => setActiveTab("grid")}
      >
        Unit List
      </button>
    </div>

    {/* ================= FORM ================= */}
    {activeTab === "form" && (
      <div className="card">
        <div className="form-grid">

          <div className="floating-field">
            <input
              placeholder=" "
              name="jobId"
              value={form.jobId}
              onChange={handleChange}
              required
            />
            <label>Job Id</label>
          </div>

          <div className="floating-field">
            <input
              placeholder=" "
              name="serialfrom"
              value={form.serialfrom}
              onChange={handleChange}
            />
            <label>Serial From</label>
          </div>

          <div className="floating-field">
            <input
              placeholder=" "
              name="serialto"
              value={form.serialto}
              onChange={handleChange}
            />
            <label>Serial To</label>
          </div>

          <select
            name="department"
            value={form.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Unit</option>

            {unit.map((d) => (
              <option key={d.unitid} value={d.unit}>
                {d.unit}
              </option>
            ))}
          </select>

        </div> {/* ✅ CLOSED form-grid */}

        <div className="btn-row">
          <button
            className="btn primary"
            //onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : form.unitId === 0 ? "Save" : "Update"}
          </button>

          <button className="btn secondary" onClick={clearForm}>
            Clear
          </button>
        </div>

      </div>
    )}

    {/* ================= GRID ================= */}
    {activeTab === "grid" && (
      <div className="card">
        <div className="search-row">

          <div className="floating-field">
            <input
              type="text"
              placeholder=" "
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
            />
            <label>Search by Unit Name</label>
          </div>

          <button
            className="btn secondary"
            onClick={() => setSearchName("")}
          >
            Clear
          </button>
        </div>

        <div className="vendor-table-wrapper">
          <table className="vendor-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Unit</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredList.map((s) => (
                <tr key={s.unitId}>
                  <td>{s.unitId}</td>
                  <td>{s.unit}</td>
                  <td>{s.phone}</td>
                  <td>{s.address}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn small edit"
                        onClick={() => editRow(s)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn small danger"
                        //onClick={() => deleteRow(s.unitId)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
);
}
