import React, { useState, useEffect } from "react";
import "./ClientMaster.css";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  FormGroup,
  Button
} from "reactstrap";


export default function ClientMaster() {
  const [activeTab, setActiveTab] = useState("form");
  const [clientList, setClientList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [totalPages, setTotalPages] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const [searchName, setSearchName] = useState("");
  const [searchGST, setSearchGST] = useState("");

  const [showModal, setShowModal] = useState(false);
 const [file, setFile] = useState(null);
 const [vendorDetails, setVendorDetails] = useState({
    clientName: "",
    clientAddress: "",
    clientPinNo: "",
    clientCity: "",
    clientState: "",
    clientDesignation: "",
    clientTelephone: "",
    clientMobile: "",
    clientEmail: "",
    clientGSTNo: ""
    });
 const [form, setForm] = useState({
  clientId: 0,
  clientName: "",
  address: "",
  city: "",
  state: "",
  pin: "",
  gstNo: "",
  vatTinNo: "",
  serviceTax: "",
  panNo: "",
  creditDays: "",
  currency: "",
  type: "",
  telephone: "",
  emailId: ""
});

  /* ================= LOAD DATA ================= */
const deleteClient = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) return;    
    const res = await fetch(`http://localhost:5009/api/ClientMaster/delete/${id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      alert("Client deleted successfully");
      loadClients();
      setActiveTab("grid");
      
    } else {
      alert("Error deleting client");
    }
    };

  const loadClients = async () => {
    const res = await fetch("http://localhost:5009/api/ClientMaster/search-client");
    const data = await res.json();

    setClientList(data);
    setTotalPages(Math.ceil(data.length / itemsPerPage));
  };

  useEffect(() => {
    loadClients();
  }, []);

  /* ================= PAGINATION ================= */

  const currentData = clientList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  /* ================= FORM HANDLING ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const clearForm = () => {
  setForm({
    clientId: 0,
    clientName: "",
    address: "",
    city: "",
    state: "",
    pin: "",
    gstNo: "",
    vatTinNo: "",
    serviceTax: "",
    panNo: "",
    creditDays: "",
    currency: "",
    type: "",
    telephone: "",
    emailId: ""
  });
};
  /* ================= SAVE ================= */

 const handleSave = async () => {
  setIsSaving(true);

  const formData = new FormData();

 Object.keys(form).forEach(k => {
  const map = {
    clientId: "ClientId",
    clientName: "ClientName",
    address: "Address",
    city: "City",
    state: "State",
    pin: "Pin",
    gstNo: "GSTNo",
    vatTinNo: "VatTinNo",
    serviceTax: "ServiceTax",
    panNo: "PanNo",
    creditDays: "CreditDays",
    currency: "Currency",
    type: "Type",
    telephone: "Telephone",
    emailId: "EmailId"
  };

  formData.append(map[k], form[k] ?? "");
});


  if (file) {
    formData.append("file", file);
  }

  const res = await fetch("http://localhost:5009/api/ClientMaster/save", {
    method: "POST",
    body: formData
  });

  if (res.ok) {
    alert("Client saved successfully");
    clearForm();
    setFile(null);
    loadClients();
    setActiveTab("grid");
  } else {
    alert("Error saving client");
  }

  setIsSaving(false);
};


  const handleSavevendorDetails = async () => {
    setIsSaving(true);  
    const res = await fetch("http://localhost:5009/api/ClientMaster/SaveClientDetails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify(vendorDetails),
    });

    if (res.ok) {
        alert("Client Details saved successfully");
        setVendorDetails({
            clientName: "",
            clientAddress: "",
            clientPinNo: "",
            clientCity: "",
            clientState: "",
            clientDesignation: "",
            clientTelephone: "",
            clientMobile: "",
            clientEmail: "",
            clientGSTNo: ""
        });
        toggleModal();
        loadClients();
    } else {
        alert("Error saving Client Details");
    }
    setIsSaving(false);
  };
  /* ================= EDIT ================= */

const editClient = async (id) => {
  const res = await fetch(
    `http://localhost:5009/api/ClientMaster/search-client?clientId=${id}`
  );

  const data = await res.json();
  if (!data.length) return alert("Client not found");

  const c = data[0];

 setForm({
  clientId: c.clientId,
  clientName: c.clientName ?? "",
  address: c.address ?? "",
  city: c.city ?? "",
  state: c.state ?? "",
  pin: c.pin ?? c.PinCode ?? "",
  gstNo: c.gstNo ?? c.GstNO ?? "",
  vatTinNo: c.vatTinNo ?? c.VatTinNo ?? "",
  serviceTax: c.serviceTax ?? c.ServiceTax ?? "",
  panNo: c.panNo ?? c.Panno ?? "",
  creditDays: c.creditDays ?? c.CreditPeriod ?? "",
  currency: c.currency ?? c.Currency ?? "",
  type: c.type ?? c.Type ?? "",
  telephone: c.telephone ?? "",
  emailId: c.emailId ?? ""
});

  setActiveTab("form");
};
  /* ================= SEARCH (CLIENT SIDE) ================= */

  const searchForm = () => {
    let filtered = clientList;

    if (searchName) {
      filtered = filtered.filter((x) =>
        x.clientName?.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (searchGST) {
      filtered = filtered.filter((x) =>
        x.gstNo?.toLowerCase().includes(searchGST.toLowerCase())
      );
    }

    setClientList(filtered);
    setCurrentPage(1);
    setTotalPages(Math.ceil(filtered.length / itemsPerPage));
  };

  /* ================= MODAL ================= */

  const toggleModal = () => setShowModal(!showModal);

  /* ================= UI ================= */

  return (
    <div className="vendor-container">
      <h2 className="page-title">Client Master</h2>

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
          Client List
        </button>
      </div>

      {/* ================= FORM ================= */}

      {activeTab === "form" && (
        <div className="card">
          <div className="form-grid">
           <input placeholder="Client Name" name="clientName" value={form.clientName} onChange={handleChange}/>

              <input placeholder="Pin No" name="pin" value={form.pin} onChange={handleChange} />
              <textarea placeholder="Address" name="address" value={form.address} onChange={handleChange} />
              <input placeholder="City" name="city" value={form.city} onChange={handleChange} />
              <input placeholder="State" name="state" value={form.state} onChange={handleChange} />
              <input placeholder="Vat Tin No" name="vatTinNo" value={form.vatTinNo} onChange={handleChange} />
              <input placeholder="Service Tax " name="serviceTax" value={form.serviceTax} onChange={handleChange} />
              
              <input placeholder="Pan No" name="panNo" value={form.panNo} onChange={handleChange} />
              <input placeholder="GST No" name="gstNo" value={form.gstNo} onChange={handleChange} />
              <input placeholder="Credit Days" name="creditDays" value={form.creditDays} onChange={handleChange} />
              <input type="file" onChange={(e) => setFile(e.target.files[0])} />

              <select name="currency" value={form.currency} onChange={handleChange}>
                 <option value="">Select Type</option>
                <option value="EURO">EURO </option>
                <option value="GBP">GBP</option>
                <option value="Rs">Rs</option>
                <option value="USD $">USD $</option>
               
              </select>

              <select name="type" value={form.type} onChange={handleChange}>
                <option value="">Select Type</option>
                <option value="DOMESTIC">DOMESTIC</option>
                <option value="EXPORT">EXPORT</option>
              </select>
          </div>

          <div className="btn-row">
            <button className="btn primary" onClick={handleSave} disabled={isSaving}>
              {form.clientId === 0 ? "Save" : "Update"}
            </button>
            <button className="btn secondary" onClick={clearForm}>Clear</button>
            <button className="btn primary" onClick={toggleModal}>Add Contact</button>
          </div>
        </div>
      )}

      {/* ================= CONTACT MODAL ================= */}

       <Modal isOpen={showModal} toggle={toggleModal} centered size="lg">
          <ModalHeader toggle={toggleModal}>Contact Details</ModalHeader>
  
          <ModalBody>
            <FormGroup>
                <div className="card">
            <div className="form-grid">
               <input placeholder=" Client Name" name="clientName"  value={form.clientName} onChange={handleChange}/>

              <textarea placeholder="client Address"  name="clientaddress" value={form.clientaddress} onChange={handleChange} />
               <input placeholder="Pin No" name="clientPinNo" value={form.clientPinNo} onChange={handleChange} />
               <input
  placeholder="Client Name"
  value={vendorDetails.clientName}
  onChange={(e) =>
    setVendorDetails({ ...vendorDetails, clientName: e.target.value })
  }
/>

                <input
  placeholder="State Name"
  value={vendorDetails.clientState}
  onChange={(e) =>
    setVendorDetails({ ...vendorDetails, clientState: e.target.value })
  }
/>

               <input placeholder="Designation/ Department" name="clientDesignation" value={form.clientDesignation} onChange={handleChange} />
               <input placeholder="Telephone No" name="clientTelephone" value={form.clientTelephone} onChange={handleChange} />
                <input placeholder="Mobile No"  name="clientMobile" value={form.clientMobile} onChange={handleChange} />
                <input placeholder="Email ID" name="clientEmail" value={form.clientEmail} onChange={handleChange} />
                 <input placeholder="GST No" name="clientGSTNo" value={form.clientGSTNo} onChange={handleChange} />
                </div>
                </div>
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
            <input placeholder="Search by Client Name" value={searchName} onChange={(e) => setSearchName(e.target.value)} />
            {/* <input placeholder="Search by GST" value={searchGST} onChange={(e) => setSearchGST(e.target.value)} /> */}
            <button className="btn primary" onClick={searchForm}>Search</button>
            <button className="btn secondary" onClick={loadClients}>Clear</button>
          </div>
          <div className="vendor-table-wrapper">

          <table className="vendor-table">

           {/* <colgroup>
  <col style={{ width: "140px" }} />
  <col style={{ width: "150px" }} />
  <col style={{ width: "260px" }} />
  <col style={{ width: "120px" }} />
  <col style={{ width: "90px" }} />
  <col style={{ width: "140px" }} />
  <col style={{ width: "180px" }} />
  <col style={{ width: "110px" }} />
  <col style={{ width: "110px" }} />
  <col style={{ width: "200px" }} />
  <col style={{ width: "120px" }} />
</colgroup> */}

            <thead>
  <tr>
    <th>Client</th>
    
    <th>Address</th>
   
    
   
    <th>Action</th>
  </tr>
</thead>

            <tbody>
  {currentData.map((c) => (
    <tr key={c.clientId}>
      <td>{c.clientName}</td>
     
      <td className="address-cell">{c.address}</td>
     
      <td>
  <div className="action-buttons">
    <button className="btn small edit" onClick={() => editClient(c.clientId)}>
      Edit
    </button>
    <button className="btn small danger" onClick={() => deleteClient(c.clientId)}>
      Delete
    </button>
  </div>
</td>

    </tr>
  ))}
</tbody>

          </table>
          </div>

          <div className="pagination">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
            <span> Page {currentPage} of {totalPages} </span>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
