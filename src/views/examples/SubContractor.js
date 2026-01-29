import React, { useEffect, useState } from "react";
import "../examples/VendorMaster.css";   // reuse same css

export default function SubContractor() {

  const [list, setList] = useState([]);
  const [activeTab, setActiveTab] = useState("form");
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    id: 0,
    name: "",
    address: "",
    contactNo: "",
    panNo: "",
    tinNo: "",
    remark: ""
  });

  
const deleteSubContractor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subcontractor?")) {
      return;
    }
    try {
      const res = await fetch(`http://localhost:5009/api/SubContractor/delete/${id}`, {
        method: "DELETE",
      });
        const result = await res.json();
        if (res.ok) {
          alert(result.message || "Deleted successfully");
          loadSubContractors();
        } else {
          alert(result || "Delete failed");
        }
    } catch {
      alert("Server error");
    }
    };
  /* ================= LOAD ================= */

  useEffect(() => {
    loadSubContractors();
  }, []);

  const loadSubContractors = async () => {
    try {
      const res = await fetch("http://localhost:5009/api/SubContractor/Get");
      const data = await res.json();
      setList(data);
    } catch {
      alert("Failed to load subcontractors");
    }
  };

  const [searchName, setSearchName] = useState("");
    
    const searchForm = async () => {
        try {
            const res = await fetch(`http://localhost:5009/api/SubContractor/Get?name=${encodeURIComponent(searchName)}`);
            const data = await res.json();
            setList(data);
        } catch {
            alert("Search failed");
        }
    };
  /* ================= FORM ================= */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const clearForm = () => {
    setForm({
      id: 0,
      name: "",
      address: "",
      contactNo: "",
      panNo: "",
      tinNo: "",
      remark: ""
    });
  };

  /* ================= SAVE ================= */

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const res = await fetch("http://localhost:5009/api/SubContractor/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const result = await res.json();

      if (res.ok) {
        alert(result.message || "Saved successfully");
        clearForm();
        loadSubContractors();
        setActiveTab("grid");
      } else {
        alert(result || "Save failed");
      }
    } catch {
      alert("Server error");
    } finally {
      setIsSaving(false);
    }
  };

  /* ================= EDIT ================= */

  const editRow = (row) => {
    setForm(row);
    setActiveTab("form");
  };

  /* ================= UI ================= */

  return (
    <div className="vendor-container">

      <h2 className="page-title">Sub Contractor Master</h2>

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
          Sub Contractor List
        </button>
      </div>

      {/* ================= FORM ================= */}

      {activeTab === "form" && (
        <div className="card">
          <div className="form-grid">
            <input placeholder="Name" name="name" value={form.name} onChange={handleChange} />
            <input placeholder="Contact No" name="contactNo" value={form.contactNo} onChange={handleChange} />
            <textarea placeholder="Address" name="address" value={form.address} onChange={handleChange} />
            <input placeholder="PAN No" name="panNo" value={form.panNo} onChange={handleChange} />
            <input placeholder="TIN No" name="tinNo" value={form.tinNo} onChange={handleChange} />
            <input placeholder="Remark" name="remark" value={form.remark} onChange={handleChange} />
          </div>

          <div className="btn-row">
            <button className="btn primary" onClick={handleSave} disabled={isSaving}>
              {form.id === 0 ? "Save" : "Update"}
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
            <input
              type="text"
              placeholder="Search by Sub Contractor Name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="search-input"
            />

            

            <button className="btn primary" onClick={searchForm}>
              Search
            </button>

            <button
              className="btn secondary"
              onClick={() => {
                setSearchName("");
               
                loadSubContractors(); // reload original list
              }}
            >
              Clear
            </button>
          </div>
          <div className="vendor-table-wrapper">
            <table className="vendor-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>PAN</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {list.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.contactNo}</td>
                    <td>{s.panNo}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn small edit" onClick={() => editRow(s)}>
                          Edit
                        </button>
                        <button className="btn small danger" onClick={() => deleteSubContractor(s.id)}> Delete </button>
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
