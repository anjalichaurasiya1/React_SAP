import React from 'react'
import "../examples/VendorMaster.css";   // reuse same css


export default function BrokerCodeMaster() {
    const [list, setList] = React.useState([]);
    const [activeTab, setActiveTab] = React.useState("form");
    const [isSaving, setIsSaving] = React.useState(false);
    const [form, setForm] = React.useState({
  id: 0,
  name: "",
  code: "",
  clearingNo: "",
  telephoneNo: "",
  fax: "",
  status: "",
  address: ""
});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));
    };

    const clearForm = () => {
        setForm({
            id: 0,
            name: "",
            code: "",
            clearingno: "",
            telephoneno: "",
            fax: "",
            status: "",
            address: ""
        });
    };
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch("http://localhost:5009/api/BrokerCodeMaster/save", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const data = await res.json();
            if (res.ok) {
                alert(data.message || "Saved successfully");
                clearForm();
                loadBrokercodes();
                setActiveTab("grid");
            } else {
                alert(data || "Save failed");
            }   
        } catch (error) {
            alert("Server error");
        } finally {
            setIsSaving(false);
        }
    };

    const loadBrokercodes = async () => {
        try {
            const res = await fetch("http://localhost:5009/api/BrokerCodeMaster/Get");
            const data = await res.json();
            setList(data);
        } catch {
            alert("Load failed");
        }
    };
    React.useEffect(() => {
        loadBrokercodes();
    }, []);

    const editRow = (row) => {
        setForm(row);
        setActiveTab("form");
    };
    const deleteBrokercode = async (id) => {
        if (!window.confirm("Are you sure you want to delete this broker code?")) {
            return;
        }
        try {
            const res = await fetch(`http://localhost:5009/api/BrokerCodeMaster/delete/${id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message || "Deleted successfully");
                loadBrokercodes();
            } else {
                alert(data || "Delete failed");
            }
        } catch {
            alert("Server error");
        }
    };

    const [searchName, setSearchName] = React.useState("");
    const searchForm = async () => {
        try {
            const res = await fetch(`http://localhost:5009/api/BrokerCodeMaster/Get?name=${encodeURIComponent(searchName)} && code=${encodeURIComponent(searchcode)} && city=${encodeURIComponent(searchcity)}  `);
            const data = await res.json();
            setList(data);
        }
        catch {
            alert("Search failed");
        }
    };
    const [searchcode, setSearchCode] = React.useState("");
    const [searchcity, setSearchCity] = React.useState("");
    // Pagination states
    const [currentPage, setCurrentPage] = React.useState(1);
    const itemsPerPage = 10;
   const totalPages = Math.ceil(list.length / itemsPerPage);

const startIndex = (currentPage - 1) * itemsPerPage;
const currentItems = list.slice(startIndex, startIndex + itemsPerPage);

    // Get current page items
   

 return (
    <div className="vendor-container">

      <h2 className="page-title"> Broker Code Master</h2>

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
         Broker Code List
        </button>
      </div>

      {/* ================= FORM ================= */}

      {activeTab === "form" && (
        <div className="card">
          <div className="form-grid">
            <input placeholder="Name" name="name" value={form.name} onChange={handleChange} />
            <input placeholder="Code" name="code" value={form.code} onChange={handleChange} />
            <textarea placeholder="Clearing No" name="clearingNo" value={form.clearingNo} onChange={handleChange} />
            <input placeholder="Telephone No" name="telephoneNo" value={form.telephoneNo} onChange={handleChange} />
            <input placeholder="Fax" name="fax" value={form.fax} onChange={handleChange} />
            <input placeholder="Status" name="status" value={form.status} onChange={handleChange} />
             <textarea placeholder="Address" name="address" value={form.address} onChange={handleChange} />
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
              placeholder="Search by Broker Code Name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="search-input"
            />
            <input
              type="text"
              placeholder="Code"
              value={searchcode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="search-input"
            />
            <input
              type="text"
              placeholder="City"
              value={searchcity}
              onChange={(e) => setSearchCity(e.target.value)}
              className="search-input"
            />

            

            <button className="btn primary" onClick={searchForm}>
              Search
            </button>

            <button
              className="btn secondary"
              onClick={() => {
                setSearchName("");
               setCurrentPage(1);
                loadBrokercodes(); // reload original list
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
                  <th>Broker Code</th>
                    <th>Clearing No</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {currentItems.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.name}</td>
                    <td>{b.code}</td>
                    <td>{b.clearingno}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn small edit" onClick={() => editRow(b)}>
                          Edit
                        </button>
                        <button className="btn small danger" onClick={() => deleteBrokercode(b.id)}> Delete </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
          <div className="pagination">
            <button className="btn small" onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} > Previous </button>
            <span> Page {currentPage} of {totalPages} </span>
            <button className="btn small" onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} > Next
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
