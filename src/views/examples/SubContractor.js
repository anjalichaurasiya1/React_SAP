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
  // 🔹 Confirm popup (same as OnClientClick confirm)
  if (!window.confirm("Are you sure you want to delete?")) return;

  try {
    const res = await fetch(
      `http://localhost:5009/api/SubContractor/delete/${id}`,
      { method: "DELETE" }
    );

    let result;
    try {
      result = await res.json(); // if API returns JSON
    } catch {
      result = await res.text(); // if API returns string
    }

    if (res.ok) {
      // 🔹 Same as: Search(); → reload grid
      loadSubContractors();

      alert(result.message || "Deleted successfully");
    } else {
      // 🔹 Same as catch message in WebForms
      alert(
        result.message ||
        "Client used by other records. Cannot be deleted."
      );
    }

  } catch (error) {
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
    
    // 🔎 CLIENT-SIDE SEARCH (LIKE EMPLOYEE)
const filteredSubContractors = list.filter((s) => {
  return (
    (!searchName ||
      s.name?.toLowerCase().includes(searchName.toLowerCase()))
  );
});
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
            <div className="floating-field">
              <input
                placeholder=" "
                name="name"
                value={form.name}
                onChange={handleChange}
              />
              <label>Name</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="contactNo"
                value={form.contactNo}
                onChange={handleChange}
              />
              <label>Contact No</label>
            </div>
            <div className="floating-field">
              <textarea
                placeholder=" "
                name="address"
                value={form.address}
                onChange={handleChange}
              />
              <label>Address</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="panNo"
                value={form.panNo}
                onChange={handleChange}
              />
              <label>PAN No</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="tinNo"
                value={form.tinNo}
                onChange={handleChange}
              />
              <label>TIN No</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="remark"
                value={form.remark}
                onChange={handleChange}
              />
              <label>Remark</label>
            </div>
           
          </div>

          <div className="btn-row">
            <button
              className="btn primary"
              onClick={handleSave}
              disabled={isSaving}
            >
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

            <button className="btn primary" onClick={() => {}}>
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
                {filteredSubContractors.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.contactNo}</td>
                    <td>{s.panNo}</td>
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
                          onClick={() => deleteSubContractor(s.id)}
                        >
                          {" "}
                          Delete{" "}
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
