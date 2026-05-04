import React, { useEffect, useState } from "react";
import "./VendorMaster.css";
import { Modal, ModalHeader,ModalBody,ModalFooter,Button, FormGroup, Input, Label} from "reactstrap";


export default function VendorMaster() {

  const [vendors, setVendors] = useState([]);
  const [activeTab, setActiveTab] = useState("form");
  const [currentPage, setCurrentPage] = useState(1);
   const [file, setFile] = useState(null);
   const [isSaving, setIsSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
  const pageSize = 10;
  const[searchTerm,setSearchTerm]=useState("");
  const [searchName, setSearchName] = useState("");
const [searchGST, setSearchGST] = useState("");



    const searchForm = () => {
  let filtered = vendors;

  if (searchName.trim() !== "") {
    filtered = filtered.filter(v =>
      v.vendorName?.toLowerCase().includes(searchName.toLowerCase())
    );
  }

  if (searchGST.trim() !== "") {
    filtered = filtered.filter(v =>
      v.gstNo?.toLowerCase().includes(searchGST.toLowerCase())
    );
  }

  setCurrentPage(1);
  setVendors(filtered);
};

  const handleSavevendorDetails = async () => {
  try {
    setIsSaving(true);

    if (!form.id || form.id === 0) {
      alert("Please save Vendor first");
      return;
    }

    const payload = {
      vendorId: form.id,
      vendorName: form.vendorName,
      new_Address: form.addressdetails || "",
      new_GSTNo: form.gstNodetails || "",
      applicableFrom: form.effectiveDate,
      createdBy: "Admin"
    };

    const res = await fetch(
      "http://localhost:5009/api/Vendor/savevendordetails",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const result = await res.json();

    if (res.ok) {
      alert(result.message || "Vendor details saved successfully");
      toggleModal();
    } else {
      alert(result || "Save failed");
    }
  } catch (err) {
    console.error(err);
    alert("Server error");
  } finally {
    setIsSaving(false);
  }
};



  const [form, setForm] = useState({
    id: 0,
    vendorName: "",
    address: "",
    telephone: "",
    vatTinNo: "",
    panNo: "",
    gstNo: "",
    email: "",
    bankName: "",
    accountNo: "",
    ifscCode: "",
    gstPeriod: "MONTHLY",
    msmeRegistered: "No"
  });

  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const res = await fetch("http://localhost:5009/api/Vendor/list");
      const data = await res.json();
      setVendors(data);
    } catch {
      alert("Failed to load vendors");
    }
  };

  /* ---------------- HANDLE INPUT ---------------- */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------------- SAVE / UPDATE ---------------- */
  const handleSave = async () => {
  try {
    setIsSaving(true);

    const formData = new FormData();
    Object.keys(form).forEach(key => {
      formData.append(key, form[key] ?? "");
    });

    if (file) {
      formData.append("file", file);
    }

    const res = await fetch("http://localhost:5009/api/Vendor/save", {
      method: "POST",
      body: formData
    });

    const result = await res.json();

    if (res.ok) {
      alert(result.message || "Vendor saved successfully");
      clearForm();
      loadVendors();
      setFile(null);
    } else {
      alert(result || "Save failed");
    }
  } catch (err) {
    alert("Server error");
  } finally {
    setIsSaving(false);
  }
};


  /* ---------------- EDIT ---------------- */
  const editVendor = (id) => {
    const vendor = vendors.find(v => v.id === id);
    if (!vendor) return;

    setForm({
      id: vendor.id,
      vendorName: vendor.vendorName,
      address: vendor.address,
      telephone: vendor.telephone,
      vatTinNo: vendor.vatTinNo,
      panNo: vendor.panNo,
      gstNo: vendor.gstNo,
      email: vendor.email,
      bankName: vendor.bankName,
      accountNo: vendor.accountNo,
      ifscCode: vendor.ifscCode,
      gstPeriod: vendor.gstPeriod,
      msmeRegistered: vendor.msmeRegistered
    });

    setActiveTab("form"); // 👈 Auto switch
  };

  /* ---------------- DELETE ---------------- */
  const deleteVendor = async (id) => {
  if (!window.confirm("Delete this vendor?")) return;

  try {
    const res = await fetch(
      `http://localhost:5009/api/Vendor/delete/${id}`,
      { method: "DELETE" }
    );

    const text = await res.text();

    if (res.ok) {
      alert(text || "Vendor deleted successfully");
      loadVendors();
    } else {
      alert(text || "Delete failed");
    }
  } catch (err) {
    console.error(err);
    alert("Server error while deleting");
  }
};

  const toggleModal = () => {
  setShowModal(!showModal);
};
  /* ---------------- CLEAR ---------------- */
  const clearForm = () => {
    setForm({
      id: 0,
      vendorName: "",
      address: "",
      telephone: "",
      vatTinNo: "",
      panNo: "",
      gstNo: "",
      email: "",
      bankName: "",
      accountNo: "",
      ifscCode: "",
      gstPeriod: "MONTHLY",
      msmeRegistered: "No"
    });
  };

  /* ---------------- PAGINATION ---------------- */
  const totalPages = Math.ceil(vendors.length / pageSize);

const startIndex = (currentPage - 1) * pageSize;
const currentData = vendors.slice(startIndex, startIndex + pageSize);


  return (
    <div className="vendor-container">
      <h2 className="page-title">Vendor Master</h2>

      {/* TABS */}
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
          Vendor List
        </button>
      </div>

      {/* ================= FORM ================= */}
      {activeTab === "form" && (
        <div className="card">
          <div className="form-grid">
            <div className="floating-field">
            <input
              placeholder=" "
              name="vendorName"
              value={form.vendorName}
              onChange={handleChange}
            /><label>Vendor Name</label></div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
              />
              <label>Telephone</label>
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
                name="gstNo"
                value={form.gstNo}
                onChange={handleChange}
              />
              <label>GST No</label>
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
                name="email"
                value={form.email}
                onChange={handleChange}
              />
              <label>Email</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="bankName"
                value={form.bankName}
                onChange={handleChange}
              />
              <label>Bank Name</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="accountNo"
                value={form.accountNo}
                onChange={handleChange}
              />
              <label>Account No</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                name="ifscCode"
                value={form.ifscCode}
                onChange={handleChange}
              />
              <label>IFSC Code</label>
            </div>
            <div className="floating-field">
              <input type="file" onChange={(e) => setFile(e.target.files[0])} />
              <label>Upload Document</label>
            </div>

            <select
              name="gstPeriod"
              value={form.gstPeriod}
              onChange={handleChange}
            >
              <option value="MONTHLY">MONTHLY</option>
              <option value="QUARTERLY">QUARTERLY</option>
            </select>

            <select
              name="msmeRegistered"
              value={form.msmeRegistered}
              onChange={handleChange}
            >
              <option>No</option>
              <option>Yes</option>
            </select>
          </div>

          <div className="btn-row">
            <button className="btn primary" onClick={handleSave}>
              {form.id === 0 ? "Save" : "Update"}
            </button>
            <button className="btn secondary" onClick={clearForm}>
              Clear
            </button>

            <button
              className="btn primary"
              onClick={toggleModal}
              disabled={isSaving}
            >
              Add Vendor Details
            </button>
            <Modal isOpen={showModal} toggle={toggleModal}></Modal>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} toggle={toggleModal} centered size="lg">
        <ModalHeader toggle={toggleModal}>Vendor Details</ModalHeader>

        <ModalBody>
          <FormGroup>
            <Label>
              <b>Vendor Name:</b>
            </Label>
            <Input type="text" value={form.vendorName} disabled />
          </FormGroup>

          <FormGroup>
            <Label>New Address:</Label>
            <Input
              type="textarea"
              value={form.addressdetails}
              onChange={(e) =>
                setForm({ ...form, addressdetails: e.target.value })
              }
            />
          </FormGroup>

          <FormGroup>
            <Label>New GST No:</Label>
            <Input
              type="text"
              value={form.gstNodetails}
              onChange={(e) =>
                setForm({ ...form, gstNodetails: e.target.value })
              }
            />
          </FormGroup>

          <FormGroup>
            <Label>Date Applicable From:</Label>
            <Input
              type="date"
              value={form.effectiveDate || ""}
              onChange={(e) =>
                setForm({ ...form, effectiveDate: e.target.value })
              }
            />
          </FormGroup>
        </ModalBody>

        <ModalFooter>
          <Button
            color="primary"
            onClick={handleSavevendorDetails}
            disabled={isSaving}
          >
            Save
          </Button>
          <Button color="secondary" onClick={toggleModal}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      {/* ================= GRID ================= */}

      {activeTab === "grid" && (
        <div className="card">
          <div className="search-row">
            <input
              type="text"
              placeholder="Search by Vendor Name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="search-input"
            />

            <input
              type="text"
              placeholder="Search by GST No"
              value={searchGST}
              onChange={(e) => setSearchGST(e.target.value)}
              className="search-input"
            />

            <button className="btn primary" onClick={searchForm}>
              Search
            </button>

            <button
              className="btn secondary"
              onClick={() => {
                setSearchName("");
                setSearchGST("");
                loadVendors(); // reload original list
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
                <th>Vendor</th>
                <th>GST</th>
                <th>Phone</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{v.vendorName}</td>
                  <td>{v.gstNo}</td>
                  <td>{v.telephone}</td>
                  <td>
                    <div className="action-buttons">
                    <button className="btn small edit" onClick={() => editVendor(v.id)} > Edit </button>
                    <button className="btn small danger" onClick={() => deleteVendor(v.id)}> Delete </button>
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
