import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader,ModalBody,ModalFooter,Button, FormGroup, Input, Label} from "reactstrap";
import "../examples/VendorMaster.css";   // reuse same css
export default function EmployeeDetails() {
    const [employees, setEmployees] = useState([]);
  const [activeTab, setActiveTab] = useState("form");
  const [isSaving, setIsSaving] = useState(false);
   const [file, setFile] = useState(null);
   const [departments, setDepartments] = useState([]);
   const [assets, setAssets] = useState([]);
   const [showModal2, setShowModal2] = useState(false);
   const [checkedAssets, setCheckedAssets] = useState([]);
   const [currentPage, setCurrentPage] = useState(1); 
   const [searchName, setSearchName] = useState("");
  const [searchEmployeeID, setSearchEmployeeID] = useState("");
const [searchWorkplace, setSearchWorkplace] = useState("");
const [assetModalOpen, setAssetModalOpen] = useState(false);
const [assetEmpName, setAssetEmpName] = useState("");
const [assetsEmployeeId, setAssetsEmployeeId] = useState("");
const [assetEmpId, setAssetEmpId] = useState("");
const [assetRows, setAssetRows] = useState([]);

// each row: { id, assetName, isReceived }

const loggedUser = localStorage.getItem("username");

const [searchForm, setSearchForm] = useState(false);



    const[leaves,setLeaves]=useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
 
  //------------------- OPEN ASSET MODAL when select living date ----------------
const openAssetModalOnLeaving = () => {
  if (!form.employeeId) {
    alert("Please enter Employee ID first");
    return;
  }

  openAssetModal(
    form.employeeId,
    `${form.name} ${form.surname}`.trim()
  );
};


const openAssetModal = (empId, empName) => {
  setAssetsEmployeeId(empId);
  setAssetEmpName(empName);
  loadEmployeeAssets(empId);
  setAssetModalOpen(true);
};
const closeAssetModal = () => {


  setAssetModalOpen(false);
  setAssetRows([]);
};

// LOAD ASSETS ASSIGNED TO EMPLOYEE
const loadEmployeeAssets = async (empId) => {
  try {
    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/GetEmployeeAssetsByEmpId?empId=${empId}`
    );
    const data = await res.json();

    setAssetRows(
      data.map(a => ({
        id: a.Id,
        assetName: a.AssetName,
        isReceived: a.IsReceived
      }))
    );
  } catch (err) {
    console.error(err);
    setAssetRows([]);
  }
};
const toggleReceived = (index) => {
  const updated = [...assetRows];
  updated[index].isReceived = !updated[index].isReceived;
  setAssetRows(updated);
};

const saveAssets = async () => {
  try {
    if (!assetsEmployeeId || !assetEmpName) {
      alert("Please enter Employee Name");
      return;
    }

    // Loop exactly like GridView.Rows
    for (const row of assetRows) {
      if (!row.assetName) continue;
      if (!row.isReceived) continue;

      const formData = new FormData();
      formData.append("Id", row.id || 0);               // AssetsId
      formData.append("EmpId", assetsEmployeeId);             // EmpId
      formData.append("AssetsName", row.assetName);     // Asset
      formData.append("Name", assetEmpName);            // Employee Name
      formData.append("Received", row.isReceived ? "Yes" : "No");              // Checked
      formData.append("AllocatedBy", loggedUser);       // Session user

      const res = await fetch( "http://localhost:5009/api/EmployeeDetails/InsertEmployeeAssets",
        {
          method: "POST",
          body: formData // IMPORTANT: FromForm
        }
      );

      if (!res.ok) {
        const err = await res.text();
        alert(err || "Error saving asset");
        return;
      }
    }

    alert("All assets saved successfully!");
    setAssetModalOpen(false);

  } catch (err) {
    console.error(err);
    alert("Server error while saving assets");
  }
};




 const filteredEmployees = employees.filter(e => {
  return (
    (!searchEmployeeID || e.employeeId?.toString().includes(searchEmployeeID)) &&
    (!searchWorkplace || e.workplace?.toLowerCase().includes(searchWorkplace.toLowerCase())) &&
    (!searchName || e.name?.toLowerCase().includes(searchName.toLowerCase()))
  );
});




const toggleModal2 = (empId) => {
  setSelectedEmployeeId(Number(empId));
  setShowModal2(true);
};


   const [formAssets, setFormAssets] = useState({
    id: 0,
    employeeId: "",
    assetName: "",
    assetCode: "",
    assignDate: "",
    returnDate: "",
    conditionOnAssign: "",
    conditionOnReturn: "",
    remarks: ""
  });

  
   const handleAssetsAssign = async () => {
  if (!form.employeeId) {
    alert("Employee ID missing");
    return;
  }

  if (checkedAssets.length === 0) {
    alert("Please select at least one asset");
    return;
  }
const loggedUser = localStorage.getItem("username");
  const payload = {
  empId: String(form.employeeId),
  employeeName: `${form.name} ${form.surname}`,
   allocatedBy: loggedUser,
  assets: checkedAssets   // ["SIM", "Mobile"]
};



  try {
    setIsSaving(true);

    const res = await fetch(
      "http://localhost:5009/api/EmployeeDetails/InsertEmployeeAssetsData",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

   let resultText;

try {
  resultText = await res.text(); // works for text & json
} catch {
  resultText = "Unknown error";
}

if (res.ok) {
  alert(resultText || "Assets assigned successfully");
  setCheckedAssets([]);
  setShowModal2(false);
} else {
  alert(resultText || "Save failed");
}

  } catch (err) {
    console.error(err);
    alert("Server error");
  } finally {
    setIsSaving(false);
  }
};
const handleSalaryChange = (e) => {
  const { name, value } = e.target;
  setVendorDetails(prev => ({
    ...prev,
    [name]: value
  }));
};


  

  const [form, setForm] = useState({
    id: 0,
    employeeId: "",
    name: "",
    surname: "",
    fatherName: "",
    designation: "",
    dateOfBirth: "",
    dateOfJoining: "",
    dateOfLeaving: "",
    gender: "",
    address: "",
    permanentAddress: "",
    panNo: "",
    aadharNo: "",
    pfNo: "",
    esicNo: "",
    uanNo: "",
    mobileNo: "",
    email: "",
    applyPF: "",
    applyESIC: "",
    npsDeduction: "",
    workplace: "",
    category: "",
    department: "",
    bankName: "",
    bankAccount: "",
    file: null,
    ifscCode: "",
    letterDate: ""
  });

  /* ---------------- HANDLE INPUT ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  /* ---------------- CLEAR FORM ---------------- */
  const clearForm = () => {
    setForm({
      id: 0,
      employeeId: "",
      name: "",
      surname: "",
      fatherName: "",
      designation: "",
      dateOfBirth: "",
      dateOfJoining: "",
      dateOfLeaving: "",
      gender: "",
      address: "",
      permanentAddress: "",
      panNo: "",
      aadharNo: "",
      pfNo: "",
      esicNo: "",
      uanNo: "",
      mobileNo: "",
      email: "",
      applyPF: "",
      applyESIC: "",
      npsDeduction: "",
      workplace: "",
      category: "",
      department: "",
      bankName: "",
      bankAccount: "",
      ifscCode: "",
      file: null,
      letterDate: ""
    });
  };

   const pageSize = 10; // how many rows per page

  const totalPages = Math.ceil(filteredEmployees.length / pageSize);

const startIndex = (currentPage - 1) * pageSize;
const paginatedEmployees = filteredEmployees.slice(
  startIndex,
  startIndex + pageSize
);



  /* ---------------- SAVE ---------------- */
  const handleSave = async () => {
  try {
    setIsSaving(true);

    const formData = new FormData();

    // ===== REQUIRED MAPPING (MATCH C# MODEL NAMES) =====
    formData.append("EmployeeId", form.employeeId);
    formData.append("Name", form.name);
    formData.append("Surname", form.surname);
    formData.append("FatherName", form.fatherName);
    formData.append("Designation", form.designation);

    formData.append("DateOfBirth", form.dateOfBirth);
    formData.append("DateOfJoining", form.dateOfJoining);
    formData.append("DateOfLeaving", form.dateOfLeaving);

    formData.append("Gender", form.gender);
    formData.append("Address", form.address);
    formData.append("PermanentAddress", form.permanentAddress);

    formData.append("PanNo", form.panNo);
    formData.append("AadharNo", form.aadharNo);
    formData.append("MobileNo", form.mobileNo);
    formData.append("Email", form.email);
    formData.append("ApplyPF", form.applyPF);
    formData.append("ApplyESIC", form.applyESIC);
    formData.append("NpsDeduction", form.npsDeduction);

    formData.append("WorkPlace", form.workplace);
    formData.append("Category", form.category);
    formData.append("Department", form.department);

    formData.append("BankName", form.bankName);
    formData.append("BankAccount", form.bankAccount);
    formData.append("IFSCCode", form.ifscCode);

    formData.append("Username", "anjali"); // or from session

    // ===== FILE =====
    if (file) {
      formData.append("file", file);
    }

    // ===== API CALL =====
    const res = await fetch(
      "http://localhost:5009/api/EmployeeDetails/save",
      {
        method: "POST",
        body: formData //  NO headers
      }
    );

   const text = await res.text();
let result;

try {
  result = JSON.parse(text);
} catch {
  result = text;
}


    if (res.ok) {
      alert(result.message || "Employee saved successfully");
      clearForm();
      loadEmployees();
      setActiveTab("grid");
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



/*------------- Calculate Leaves ----------------*/
const handleCalculateLeaves = async () => {
  if (!selectedEmployeeId) {
    alert("Employee not selected");
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/GetCalculateLeaves?employeeId=${selectedEmployeeId}`
    );

    const data = await res.json();

    if (res.ok) {
      setForm(prev => ({
  ...prev,
  pl: data[0]?.pl || "",
  cl: data[0]?.cl || "",
  sl: data[0]?.sl || ""
}));


      alert("Leaves calculated successfully");
    }
  } catch (err) {
    alert("Server error");
  }
};


  /* ---------------- LOAD LIST ---------------- */
  const loadDepartments = async () => {
  try {
    const res = await fetch(
      "http://localhost:5009/api/EmployeeDetails/GetDepartmentById"
    );
    const data = await res.json();
    setDepartments(data);
  } catch (error) {
    alert("Failed to load departments");
  }
};

const loadEmployeeByEmployeeId = async (employeeId) => {
  try {
    setIsSaving(true);

    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/Search_Edit_Employee_Details?Employee_ID=${employeeId}`
    );

    if (!res.ok) {
      alert("Employee not found");
      return;
    }

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      alert("No employee data returned");
      return;
    }

    const e = data[0]; // ONE record

    /* ================= FILL FORM ================= */
    setForm({
      id: e.id,
      employeeId: e.Employee_ID,
      name: e.Employee_Name,
      surname: e.Sur_Name,
      fatherName: e.Father_Name,
      designation: e.Designation,

      dateOfJoining: e.Date_of_joining || "",
      dateOfBirth: e.Date_of_Birth || "",
      dateOfLeaving: e.Date_of_leving || "",

      gender: e.Gender || "",
      address: e.Address || "",
      permanentAddress: e.Pernament_address || "",

      panNo: e.PAN_no || "",
      aadharNo: e.Aadhar_Card_no || "",
      pfNo: e.PF_no || "",
      esicNo: e.ESIC_no || "",
      uanNo: e.UAN_No || "",

      mobileNo: e.Mobile_no || "",
      email: e.email_id || "",

      bankName: e.Bank_Name || "",
      bankAccount: e.Bank_Acount_No || "",
      ifscCode: e.IFSC_code || "",

      workplace: e.WorkPlace || "",
      applyPF: e.ApplyPF || "",
      applyESIC: e.ApplyEsic || "",
      npsDeduction: e.NPS_Deduction || "",

      category: e.Category || "",
      department: e.Department || "",

      letterDate: e.Date_of_Letter || "",

      dutyHours: e.DutyHours || "",
      minimumDutyHours: e.Minimum_DutyHours || "",
      lunchHours: e.LunchHours || "",
      otapplicable: e.OT_Applicable || "",
      isShiftApplicable: e.IsShiftApplicable || "",

      file: null
    });

    setSelectedEmployeeId(e.Employee_ID);
    setActiveTab("form"); // switch to form like ASP.NET

  } catch (err) {
    console.error(err);
    alert("Server error while loading employee");
  } finally {
    setIsSaving(false);
  }
};



useEffect(() => {
  loadDepartments();
}, []);


  const loadEmployees = async () => {
  try {
    const res = await fetch(
      "http://localhost:5009/api/EmployeeDetails/Search_Employee_Details"
    );

    const data = await res.json();

    const mapped = data.map(e => ({
      id: e.Id,
      employeeId: e.Employee_ID,
      name: e.Employee_Name,
      surname: e.Sur_Name,
      fatherName: e.Father_Name,
      designation: e.Designation,
      dateOfBirth: e.Date_of_Birth,
      dateOfJoining: e.Date_of_joining,
      dateOfLeaving: e.Date_of_leving,
      gender: e.Gender,
      address: e.Address,
      permanentAddress: e.Pernament_address,
      panNo: e.PAN_no,
      aadharNo: e.Aadhar_Card_no,
      pfNo: e.PF_no,
      esicNo: e.ESIC_no,
      uanNo: e.uan_no,
      mobileNo: e.Mobile_no,
      email: e.email_id,
      workplace: e.WorkPlace,
      category: e.Category,
      department: e.Department,
      bankName: e.Bank_Name,
      bankAccount: e.Bank_Acount_No,
      ifscCode: e.IFSC_code,
      letterDate: e.Letter_Date
    }));

    setEmployees(mapped);
  } catch (err) {
    console.error(err);
    alert("Failed to load employees");
  }
};

//------Load Salary Rate Data By this function-------------///
const resetSalaryForm = (employeeId = "") => {
  setVendorDetails({
    empid: employeeId,
    aaplyform: "",
    basic: "",
    hra: "",
    medical: "",
    conveyance: "",
    cca: "",
    other: "",
    pl: "",
    cl: "",
    sl: "",
    lta: "",
    dutyHours: "8.5",
    minimumDutyHours: "6.0",
    lunchHours: "0.5",
    isShiftApplicable: "",
    otapplicable: ""
  });
};


const loadSalaryByEmployeeId = async (employeeId) => {
  try {
    setIsSaving(true);

    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/GetSalaryRateDataByEmpId?empCode=${employeeId}`
    );

    // 🔹 CASE 1: API error / no salary record
    if (!res.ok) {
      resetSalaryForm(employeeId);
      setShowModal(true);
      return;
    }

    const data = await res.json();

    // 🔹 CASE 2: Empty result
    if (!Array.isArray(data) || data.length === 0) {
      resetSalaryForm(employeeId);
      setShowModal(true);
      return;
    }

    // 🔹 CASE 3: Existing salary record
    const s = data[0];

    setVendorDetails({
      empid: s.Employee_ID,
      aaplyform: toInputDate(s.Date),
      basic: s.Basic || "",
      hra: s.HRA || "",
      medical: s.Medical || "",
      conveyance: s.Conveyance || "",
      cca: s.CCA || "",
      other: s.Other || "",
      pl: s.PL || "",
      cl: s.CL || "",
      sl: s.SL || "",
      lta: s.LTA || "",
      dutyHours: s.DutyHours || "8.5",
      minimumDutyHours: s.Minimum_DutyHours || "6.0",
      lunchHours: s.LunchHours || "0.5",
      isShiftApplicable: s.IsShiftApplicable || "",
      otapplicable: s.OT_Applicable || ""
    });

    setShowModal(true);

  } catch (err) {
    console.error(err);
    resetSalaryForm(employeeId);   // 🔹 NETWORK ERROR → BLANK FORM
    setShowModal(true);
  } finally {
    setIsSaving(false);
  }
};


const toInputDate = (ddmmyyyy) => {
  if (!ddmmyyyy) return "";
  const [dd, mm, yyyy] = ddmmyyyy.split("/");
  return `${yyyy}-${mm}-${dd}`;
};



const loadAssets = async (empId) => {
  try {
    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/GetAssetsName?empId=${empId}`
    );
    const data = await res.json();

    //  SAFETY CHECK
    if (Array.isArray(data)) {
      setAssets(data);
    } 
    else if (Array.isArray(data.data)) {
      setAssets(data.data);
    } 
    else {
      console.error("Invalid assets response:", data);
      setAssets([]); // prevent crash
    }

  } catch (error) {
    console.error(error);
    setAssets([]);
    alert("Failed to load assets");
  }
};

  
useEffect(() => {
  if (showModal2 && selectedEmployeeId) {
    loadAssets(selectedEmployeeId);
  }
}, [showModal2, selectedEmployeeId]);


  useEffect(() => {
    loadEmployees();
  }, []);

  /* ---------------- EDIT ---------------- */
 const editEmployee = (id) => {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;

  setForm({
    id: emp.id,
    employeeId: emp.employeeId,
    name: emp.name,
    surname: emp.surname,
    fatherName: emp.fatherName,
    designation: emp.designation,
    dateOfBirth: emp.dateOfBirth || "",
    dateOfJoining: emp.dateOfJoining || "",
    dateOfLeaving: emp.dateOfLeaving || "",
    gender: emp.gender || "",
    address: emp.address || "",
    permanentAddress: emp.permanentAddress || "",
    panNo: emp.panNo || "",
    aadharNo: emp.aadharNo || "",
    pfNo: emp.pfNo || "",
    esicNo: emp.esicNo || "",
    uanNo: emp.uanNo || "",
    mobileNo: emp.mobileNo || "",
    email: emp.email || "",
    applyPF: emp.applyPF || "",
    applyESIC: emp.applyESIC || "",
    npsDeduction: emp.npsDeduction || "",
    workplace: emp.workplace || "",
    category: emp.category || "",
    department: emp.department || "",
    bankName: emp.bankName || "",
    bankAccount: emp.bankAccount || "",
    ifscCode: emp.ifscCode || "",
    letterDate: emp.letterDate || "",
    file: null
  });

  setSelectedEmployeeId(emp.id);
  setActiveTab("form");      // ✅ SAME AS VENDOR
};



const openChecklistModal = (empId) => {
  setSelectedEmployeeId(Number(empId));
  setShowModal2(true);
};

const closeChecklistModal = () => {
  setShowModal2(false);
};


  /* ---------------- DELETE ---------------- */
  const deleteEmployee = async (id) => {
    if (!window.confirm("Delete this employee?")) return;

    await fetch(`http://localhost:5009/api/EmployeeDetails/delete/${id}`, {
      method: "DELETE"
    });

    loadEmployees();
  };

  /* ---------------- MODAL ---------------- */
  const [showModal, setShowModal] = useState(false);
  const toggleModal = () => {
    setShowModal(!showModal);

  };
  
 
  const [vendorDetails, setVendorDetails] = useState({
    empid: 0,
    aaplyform: "",
    basic: "",
    hra: "",
    medical: "",
    conveyance: "",
    cca: "",
    other: "",
    pl: "",
    cl: "",
    sl: "",
    lta: "",
    dutyHours: "",
    minimumDutyHours: "",
    lunchHours: "",
    isShiftApplicable: "",
    otapplicable: ""
  });
const handleSavevendorDetails = async () => {
  try {
    setIsSaving(true);

    const payload = {
      employee_ID: Number(form.empid),
      bassic: Number(form.basic),
      hra: Number(form.hra),
      medical: Number(form.medical),
      conveyavce: Number(form.conveyance),
      cca: Number(form.cca),
      other: Number(form.other),
      pl: Number(form.pl || 0),
      cl: Number(form.cl || 0),
      sl: Number(form.sl || 0),
      lta: Number(form.lta),
      nps: "NO",
      date: new Date().toISOString().split("T")[0], // yyyy-MM-dd
      username: "anjali",
      duty: form.dutyHours,
      minimum_Duty: form.minimumDutyHours,
      lunchHours: form.lunchHours,
      ot_Applicable: form.otapplicable,
      isShiftApplicable: form.isShiftApplicable
    };

    const res = await fetch(
      "http://localhost:5009/api/EmployeeDetails/Insert_Salary_rate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const result = await res.json();

    if (res.ok) {
      alert(result.message || "Salary saved successfully");
      setShowModal(false);
    } else {
      alert(result || "Save failed");
    }
  } catch (err) {
    alert("Server error");
  } finally {
    setIsSaving(false);
  }
};

  
  return (
    <div className="vendor-container">
      <h2 className="page-title">Employee Details Master</h2>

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
          Employee List
        </button>
      </div>

      {/* ================= FORM ================= */}
      {activeTab === "form" && (
        <div className="card">
          <div className="form-grid">
            <input
              name="employeeId"
              placeholder="Employee ID"
              value={form.employeeId}
              onChange={handleChange}
            />
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
            />
            <input
              name="surname"
              placeholder="Surname"
              value={form.surname}
              onChange={handleChange}
            />
            <input
              name="fatherName"
              placeholder="Father Name"
              value={form.fatherName}
              onChange={handleChange}
            />

            <input
              name="designation"
              placeholder="Designation"
              value={form.designation}
              onChange={handleChange}
            />
            <div className="date-field">
              <label>Date Of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
              />
            </div>

            <div className="date-field">
              <label>Date Of Joining</label>
              <input
                type="date"
                name="dateOfJoining"
                value={form.dateOfJoining}
                onChange={handleChange}
              />
            </div>

            <input
              type="date"
              name="dateOfLeaving"
              value={form.dateOfLeaving}
              onChange={(e) => {
                handleChange(e); // existing form update
                openAssetModalOnLeaving(); // open modal
              }}
            />

            <select name="gender" value={form.gender} onChange={handleChange}>
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>

            <textarea
              name="address"
              placeholder="Address"
              value={form.address}
              onChange={handleChange}
            />
            <textarea
              name="permanentAddress"
              placeholder="Permanent Address"
              value={form.permanentAddress}
              onChange={handleChange}
            />

            <input
              name="panNo"
              placeholder="PAN No"
              value={form.panNo}
              onChange={handleChange}
            />
            <input
              name="aadharNo"
              placeholder="Aadhar No"
              value={form.aadharNo}
              onChange={handleChange}
            />

            <input
              name="pfNo"
              placeholder="PF No"
              value={form.pfNo}
              onChange={handleChange}
            />
            <input
              name="esicNo"
              placeholder="ESIC No"
              value={form.esicNo}
              onChange={handleChange}
            />
            <input
              name="uanNo"
              placeholder="UAN No"
              value={form.uanNo}
              onChange={handleChange}
            />

            <input
              name="mobileNo"
              placeholder="Mobile No"
              value={form.mobileNo}
              onChange={handleChange}
            />
            <input
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />

            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <select name="applyPF" value={form.applyPF} onChange={handleChange}>
              <option value="">Select Apply PF</option>
              <option>Yes</option>
              <option>No</option>
            </select>
            <select
              name="applyESIC"
              value={form.applyESIC}
              onChange={handleChange}
            >
              <option value="">Select Apply ESIC</option>
              <option>Yes</option>
              <option>No</option>
            </select>
            <select
              name="npsDeduction"
              value={form.npsDeduction}
              onChange={handleChange}
            >
              <option value="">Select NPS Deduction</option>
              <option>Yes</option>
              <option>No</option>
            </select>

            <input
              name="workplace"
              placeholder="Workplace"
              value={form.workplace}
              onChange={handleChange}
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              <option>Permanent</option>
              <option>Temporary</option>
            </select>

            <select
              name="department"
              value={form.department}
              onChange={handleChange}
            >
              <option value="">Select Department</option>

              {departments.map((d) => (
                <option key={d.id} value={d.department}>
                  {d.department}
                </option>
              ))}
            </select>

            <input
              name="bankName"
              placeholder="Bank Name"
              value={form.bankName}
              onChange={handleChange}
            />
            <input
              name="bankAccount"
              placeholder="Bank Account"
              value={form.bankAccount}
              onChange={handleChange}
            />
            <input
              name="ifscCode"
              placeholder="IFSC Code"
              value={form.ifscCode}
              onChange={handleChange}
            />

            {/* <input
              type="date"
              name="letterDate"
              value={form.letterDate}
              onChange={handleChange}
            /> */}

            <div className="date-field">
              <label>Letter Date</label>
              <input
                type="date"
                name="letterDate"
                value={form.letterDate}
                onChange={handleChange}
              />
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

            <button
              className="btn primary"
              onClick={() => {
                if (form.employeeId) {
                  // HAS Employee ID → LOAD SALARY DATA
                  loadSalaryByEmployeeId(form.employeeId);
                } else {
                  // No Employee ID → OPEN BLANK SALARY FORM
                  resetSalaryForm("");

                  setShowModal(true); // open modal
                }
              }}
            >
              Salary Structure
            </button>

            <button
              className="btn primary"
              onClick={() => toggleModal2(form.employeeId)} // pass employee id
              disabled={isSaving}
            >
              {" "}
              Check List{" "}
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showModal2} toggle={toggleModal2} centered size="lg">
        <ModalHeader toggle={toggleModal2}>Check List</ModalHeader>

        <ModalBody>
          <FormGroup>
            <div className="card">
              <div className="form-grid">
                <table className="vendor-table">
                  <thead>
                    <tr>
                      <th>Sr</th>
                      <th>Assets</th>
                      <th>CheckList</th>
                    </tr>
                    <tr></tr>
                  </thead>
                  <tbody>
                    {Array.isArray(assets) && assets.length > 0 ? (
                      assets.map((a, index) => (
                        <tr key={a.id || index}>
                          <td>{index + 1}</td>
                          <td>{a.assetsName}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={checkedAssets.includes(a.assetsName)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setCheckedAssets([
                                    ...checkedAssets,
                                    a.assetsName,
                                  ]);
                                } else {
                                  setCheckedAssets(
                                    checkedAssets.filter(
                                      (x) => x !== a.assetsName,
                                    ),
                                  );
                                }
                              }}
                            />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" style={{ textAlign: "center" }}>
                          No assets found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </FormGroup>
        </ModalBody>

        <ModalFooter>
          <Button
            color="primary"
            onClick={handleAssetsAssign}
            disabled={isSaving}
          >
            Save
          </Button>

          <Button color="secondary" onClick={closeChecklistModal}>
            Close
          </Button>
        </ModalFooter>
      </Modal>
      <Modal isOpen={assetModalOpen} size="lg" centered>
        <ModalHeader toggle={() => setAssetModalOpen(false)}>
          Employee Asset Form
        </ModalHeader>

        <ModalBody>
          <div className="card">
            {/* EMPLOYEE NAME */}
            <div style={{ marginBottom: 15 }}>
              <label>
                <b>Emp Name:</b>
              </label>
              <input
                value={assetsEmployeeId}
                readOnly
                style={{ width: 220, marginLeft: 10 }}
              />
              <label>
                <b>Emp Name:</b>
              </label>
              <input
                value={assetEmpName}
                readOnly
                style={{ width: 220, marginLeft: 10 }}
              />
            </div>

            {/* ASSET GRID */}
            <table className="vendor-table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Assets</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {assetRows.length > 0 ? (
                  assetRows.map((row, index) => (
                    <tr key={row.id}>
                      <td style={{ textAlign: "center" }}>{index + 1}</td>
                      <td>
                        <input
                          value={row.assetName}
                          readOnly
                          style={{ width: "100%" }}
                        />
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={row.isReceived}
                          onChange={() => toggleReceived(index)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center" }}>
                      No assets found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </ModalBody>

        <ModalFooter>
          <Button color="primary" onClick={saveAssets}>
            Save
          </Button>
          <Button color="secondary" onClick={() => setAssetModalOpen(false)}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={showModal} toggle={toggleModal} centered size="lg">
        <ModalHeader toggle={toggleModal}>Salary Structure</ModalHeader>

        <ModalBody>
          <FormGroup>
            <div className="card">
              <div className="form-grid">
                <input
                  placeholder="Employee ID"
                  name="empid"
                  value={vendorDetails.empid}
                  readOnly
                />

                <input
                  type="date"
                  name="aaplyform"
                  value={vendorDetails.aaplyform}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="Basic"
                  name="basic"
                  value={vendorDetails.basic || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="HRA"
                  name="hra"
                  value={vendorDetails.hra || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="Medical"
                  name="medical"
                  value={vendorDetails.medical || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="Conveyance"
                  name="conveyance"
                  value={vendorDetails.conveyance || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="CCA"
                  name="cca"
                  value={vendorDetails.cca || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="Other"
                  name="other"
                  value={vendorDetails.other || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="PL"
                  name="pl"
                  value={vendorDetails.pl || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="CL"
                  name="cl"
                  value={vendorDetails.cl || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="SL"
                  name="sl"
                  value={vendorDetails.sl || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="LTA"
                  name="lta"
                  value={vendorDetails.lta || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="DutyHours"
                  name="dutyHours"
                  value={vendorDetails.dutyHours || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="MinimumDutyHours"
                  name="minimumDutyHours"
                  value={vendorDetails.minimumDutyHours || ""}
                  onChange={handleSalaryChange}
                />

                <input
                  placeholder="LunchHours"
                  name="lunchHours"
                  value={vendorDetails.lunchHours || ""}
                  onChange={handleSalaryChange}
                />

                <select
                  name="isShiftApplicable"
                  value={vendorDetails.isShiftApplicable || ""}
                  onChange={handleSalaryChange}
                >
                  <option value="">Select Shift</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>

                <select
                  name="otapplicable"
                  value={vendorDetails.otapplicable || ""}
                  onChange={handleSalaryChange}
                >
                  <option value="">Select OT</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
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
          <Button
            color="primary"
            onClick={handleCalculateLeaves}
            disabled={isSaving}
          >
            Calculate Leaves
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
              placeholder="Search by Employee Name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="search-input"
            />
            <input
              placeholder="Search Employee ID"
              value={searchEmployeeID}
              onChange={(e) => setSearchEmployeeID(e.target.value)}
            />

            <input
              type="text"
              placeholder="Search by Workplace"
              value={searchWorkplace}
              onChange={(e) => setSearchWorkplace(e.target.value)}
              className="search-input"
            />

            <button className="btn primary" onClick={() => setCurrentPage(1)}>
              Search
            </button>

            <button
              className="btn secondary"
              onClick={() => {
                setSearchName("");
                setSearchEmployeeID("");
                setSearchWorkplace("");
                loadEmployees(); // reload original list
              }}
            >
              Clear
            </button>
          </div>
          <table className="vendor-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Designation</th>
                <th>Mobile</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {paginatedEmployees.map((e, index) => (
                <tr key={index}>
                  <td>{e.employeeId}</td>
                  <td>{e.name}</td>
                  <td>{e.designation}</td>
                  <td>{e.mobileNo}</td>

                  {/* <td>
        <button
          className="btn small"
          onClick={() => editEmployee(e)}
        >
          Edit
        </button>
        <button
          className="btn small"
          onClick={() => deleteEmployee(e.Id)}
        >
          Delete
        </button>
      </td> */}
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn small edit"
                        onClick={() => loadEmployeeByEmployeeId(e.employeeId)}
                        disabled={isSaving}
                      >
                        {isSaving ? "Loading..." : "Edit"}
                      </button>

                      <button
                        className="btn small danger"
                        onClick={() => deleteEmployee(e.id)}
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
          <div className="pagination">
            <button
              className="btn small"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              {" "}
              Previous{" "}
            </button>
            <span>
              {" "}
              Page {currentPage} of {totalPages}{" "}
            </span>
            <button
              className="btn small"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              {" "}
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
