import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  FormGroup,
  Input,
  Label,
} from "reactstrap";
import "../examples/VendorMaster.css"; // reuse same css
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
  const[searchcategory,setSearchcategory]=useState("");
  
  // each row: { id, assetName, isReceived }

  const loggedUser = localStorage.getItem("username");

  const [searchForm, setSearchForm] = useState(false);

  const [leaves, setLeaves] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const userLevel = localStorage.getItem("level");
  //------------------- OPEN ASSET MODAL when select living date ----------------
  const openAssetModalOnLeaving = () => {
    if (!form.employeeId) {
      alert("Please enter Employee ID first");
      return;
    }

    openAssetModal(form.employeeId, `${form.name} ${form.surname}`.trim());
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
        `http://localhost:5009/api/EmployeeDetails/GetEmployeeAssetsByEmpId?empId=${empId}`,
      );
      const data = await res.json();

      setAssetRows(
        data.map((a) => ({
          id: a.Id,
          assetName: a.AssetName,
          isReceived: a.IsReceived,
        })),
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
        formData.append("Id", row.id || 0); // AssetsId
        formData.append("EmpId", assetsEmployeeId); // EmpId
        formData.append("AssetsName", row.assetName); // Asset
        formData.append("Name", assetEmpName); // Employee Name
        formData.append("Received", row.isReceived ? "Yes" : "No"); // Checked
        formData.append("AllocatedBy", loggedUser); // Session user

        const res = await fetch(
          "http://localhost:5009/api/EmployeeDetails/InsertEmployeeAssets",
          {
            method: "POST",
            body: formData, // IMPORTANT: FromForm
          },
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

  const filteredEmployees = employees.filter((e) => {
    return (
      (!searchEmployeeID ||
        e.employeeId?.toString().includes(searchEmployeeID)) &&
      (!searchWorkplace ||
        e.workplace?.toLowerCase().includes(searchWorkplace.toLowerCase())) &&
      (!searchName || e.name?.toLowerCase().includes(searchName.toLowerCase())) &&
      (!searchcategory || e.category?.toLowerCase().includes(searchcategory.toLowerCase()))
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
    remarks: "",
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
      assets: checkedAssets, // ["SIM", "Mobile"]
    };

    try {
      setIsSaving(true);

      const res = await fetch(
        "http://localhost:5009/api/EmployeeDetails/InsertEmployeeAssetsData",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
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
    setVendorDetails((prev) => ({
      ...prev,
      [name]: value,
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
    letterDate: "",
  });

  /* ---------------- HANDLE INPUT ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

 const convertToInputDate = (dateStr) => {
  if (!dateStr) return "";

  // if format dd/MM/yyyy
  if (dateStr.includes("/")) {
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const [dd, mm, yyyy] = parts;
      return `${yyyy}-${mm}-${dd}`;
    }
  }

  // if SQL ISO format
  if (dateStr.includes("T")) {
    return dateStr.split("T")[0];
  }

  return "";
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
      letterDate: "",
    });
  };

  const pageSize = 10; // how many rows per page

  const totalPages = Math.ceil(filteredEmployees.length / pageSize);

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + pageSize,
  );

  /* ---------------- SAVE ---------------- */
 const handleSave = async () => {
  if (!validateForm()) return;

  try {
    setIsSaving(true);

    const formData = new FormData();

    formData.append("Id", form.id || 0);

    // ===== FIX: Ensure EmployeeId is a number =====
    if (form.employeeId) {
      // Remove any non-numeric characters and convert to number
      const numericEmployeeId = String(form.employeeId).replace(/\D/g, '');
      if (numericEmployeeId) {
        formData.append("EmployeeId", parseInt(numericEmployeeId, 10));
      } else {
        alert("Employee ID must contain only numbers");
        setIsSaving(false);
        return;
      }
    }

    // Rest of your field mappings...
    if (form.name)
      formData.append("Name", form.name);
    if (form.surname)
      formData.append("Surname", form.surname);
    if (form.fatherName)
      formData.append("FatherName", form.fatherName);
    if (form.designation)
      formData.append("Designation", form.designation);
    if (form.dateOfBirth)
      formData.append("DateOfBirth", form.dateOfBirth);
    if (form.dateOfJoining)
      formData.append("DateOfJoining", form.dateOfJoining);
    if (form.dateOfLeaving)
      formData.append("DateOfLeaving", form.dateOfLeaving);
    if (form.gender)
      formData.append("Gender", form.gender);
    if (form.address)
      formData.append("Address", form.address);
    if (form.permanentAddress)
      formData.append("PermanentAddress", form.permanentAddress);
    if (form.panNo)
      formData.append("PanNo", form.panNo);
    if (form.aadharNo)
      formData.append("AadharNo", form.aadharNo);
    if (form.mobileNo)
      formData.append("MobileNo", form.mobileNo);
    if (form.email)
      formData.append("Email", form.email);
    if (form.applyPF)
      formData.append("ApplyPF", form.applyPF);
    if (form.applyESIC)
      formData.append("ApplyESIC", form.applyESIC);
    if (form.npsDeduction)
      formData.append("NpsDeduction", form.npsDeduction);
    if (form.workplace)
      formData.append("WorkPlace", form.workplace);
    if (form.category)
      formData.append("Category", form.category);
    if (form.department)
      formData.append("Department", form.department);
    if (form.bankName)
      formData.append("BankName", form.bankName);
    if (form.bankAccount)
      formData.append("BankAccount", form.bankAccount);
    if (form.ifscCode)
      formData.append("IFSCCode", form.ifscCode);
    if (form.letterDate)
      formData.append("LetterDate", form.letterDate);

   formData.append("Username", localStorage.getItem("username")); // or from session

    // ===== FILE =====
    if (file) {
      formData.append("file", file);
    }

    // Log form data for debugging
    console.log("Sending FormData:");
    for (let pair of formData.entries()) {
      console.log(pair[0] + ':', pair[1], '(', typeof pair[1], ')');
    }

    // ===== API CALL =====
    const res = await fetch("http://localhost:5009/api/EmployeeDetails/save", {
      method: "POST",
      body: formData,
    });

    const responseText = await res.text();
    console.log("Response Status:", res.status);
    console.log("Response Text:", responseText);

    // Try to parse as JSON, fallback to text
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      responseData = responseText;
      console.log("Could not parse as JSON, using raw text");
    }

    if (res.ok) {
      // SUCCESS CASE - Always do these actions
      let successMessage = "Employee saved successfully";
      
      if (typeof responseData === 'object' && responseData !== null) {
        successMessage = responseData.message || responseData.Message || successMessage;
      } else if (typeof responseData === 'string' && responseData) {
        successMessage = responseData;
      }
      
      alert(successMessage);
      clearForm();
      setFile(null);
      await loadEmployees();
      setActiveTab("grid");
    } else {
      // ERROR CASE
      let errorMessage = "Save failed";
      
      if (typeof responseData === 'object' && responseData !== null) {
        // Check for ASP.NET Core validation errors format
        if (responseData.errors) {
          const validationErrors = Object.values(responseData.errors).flat();
          errorMessage = validationErrors.join('\n');
        } else {
          errorMessage = responseData.message || 
                        responseData.Message || 
                        responseData.error || 
                        responseData.Error || 
                        responseData.title ||
                        JSON.stringify(responseData);
        }
      } else if (typeof responseData === 'string' && responseData) {
        errorMessage = responseData;
      }
      
      alert(errorMessage);
    }
  } catch (err) {
    console.error("Save error:", err);
    alert("Server error: " + (err.message || "Unable to connect to server"));
  } finally {
    setIsSaving(false);
  }
};

 const validateForm = () => {
  if (!form.employeeId) {
    alert("Please Enter Employee ID");
    return false;
  }

  // Add numeric validation for Employee ID
  if (!/^\d+$/.test(String(form.employeeId))) {
    alert("Employee ID must contain only numbers");
    return false;
  }

  if (!form.name) {
    alert("Please Enter Name");
    return false;
  }

  if (!form.surname) {
    alert("Please Enter Surname");
    return false;
  }

  if (!form.address) {
    alert("Please Enter Address");
    return false;
  }

  if (!form.designation) {
    alert("Please Enter Designation");
    return false;
  }

  if (!form.dateOfJoining) {
    alert("Please Enter Joining Date");
    return false;
  }

  if (!form.department) {
    alert("Please Select Department");
    return false;
  }

  if (!form.bankName) {
    alert("Please Enter Bank Name");
    return false;
  }

  if (!form.bankAccount) {
    alert("Please Enter Bank Account Number");
    return false;
  }

  if (!form.ifscCode) {
    alert("Please Enter IFSC Code");
    return false;
  }

  if (!form.workplace) {
    alert("Please Enter Workplace");
    return false;
  }

  return true;
};
  /*------------- Calculate Leaves ----------------*/
  const handleCalculateLeaves = async () => {
    if (!selectedEmployeeId) {
      alert("Employee not selected");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5009/api/EmployeeDetails/GetCalculateLeaves?employeeId=${selectedEmployeeId}`,
      );

      const data = await res.json();

     if (res.ok) {
  setVendorDetails((prev) => ({
    ...prev,
    pl: data[0]?.pl || "",
    cl: data[0]?.cl || "",
    sl: data[0]?.sl || "",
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
        "http://localhost:5009/api/EmployeeDetails/GetDepartmentById",
      );
      const data = await res.json();
      setDepartments(data);
    } catch (error) {
      alert("Failed to load departments");
    }
  };

  const loadEmployeeByEmployeeId = async (id) => {
    try {
      setIsSaving(true);

      const res = await fetch(
         `http://localhost:5009/api/EmployeeDetails/Search_Edit_Employee_Details?id=${id}`,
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

 dateOfJoining: convertToInputDate(e.Date_of_joining),
  dateOfBirth: convertToInputDate(e.Date_of_Birth),
  dateOfLeaving: convertToInputDate(e.Date_of_leving),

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
  applyESIC: e.ApplyESIC || "",
  npsDeduction: e.NPS_Deduction || "",

  category: e.Category || "",
  department: e.Department || "",

  letterDate: convertToInputDate(e.Date_of_Letter),
  file: null,
});

setSelectedEmployeeId(e.Employee_ID);
console.log("EDIT ID =", e.id);
      setActiveTab("form"); // switch to form like ASP.NET
    } catch (err) {
      console.error(err);
      alert("Server error while loading employee");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    loadDepartments("");
  }, []);

  const loadEmployees = async () => {
  try {
    const userLevel = localStorage.getItem("level"); 

    const res = await fetch(
      `http://localhost:5009/api/EmployeeDetails/Search_Employee_Details?level=${userLevel}`
    );

    const data = await res.json();

    const mapped = data.map((e) => ({
      id: e.id,
      employeeId: e.Employee_ID,
      name: e.Employee_Name,
      designation: e.Designation,
      mobileNo: e.Mobile_no,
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
      otapplicable: "",
    });
  };

  const loadSalaryByEmployeeId = async (employeeId) => {
    try {
      setIsSaving(true);

      const res = await fetch(
        `http://localhost:5009/api/EmployeeDetails/GetSalaryRateDataByEmpId?empCode=${employeeId}`,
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
        empid: s.employeeId,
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
        otapplicable: s.OT_Applicable || "",
      });

      setShowModal(true);
    } catch (err) {
      console.error(err);
      resetSalaryForm(employeeId); // 🔹 NETWORK ERROR → BLANK FORM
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
        `http://localhost:5009/api/EmployeeDetails/GetAssetsName?empId=${empId}`,
      );
      const data = await res.json();

      //  SAFETY CHECK
      if (Array.isArray(data)) {
        setAssets(data);
      } else if (Array.isArray(data.data)) {
        setAssets(data.data);
      } else {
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
    const emp = employees.find((e) => e.id === id);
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
      file: null,
    });

    setSelectedEmployeeId(emp.id);
    setActiveTab("form"); // ✅ SAME AS VENDOR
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
      method: "DELETE",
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
    otapplicable: "",
  });
  const handleSavevendorDetails = async () => {
    try {
      setIsSaving(true);

      const payload = {
  employeeId: Number(form.employeeId),
  bassic: Number(vendorDetails.basic),
  hra: Number(vendorDetails.hra),
  medical: Number(vendorDetails.medical),
  conveyavce: Number(vendorDetails.conveyance),
  cca: Number(vendorDetails.cca),
  other: Number(vendorDetails.other),
  pl: Number(vendorDetails.pl || 0),
  cl: Number(vendorDetails.cl || 0),
  sl: Number(vendorDetails.sl || 0),
  lta: Number(vendorDetails.lta),
  npsDeduction: "NO",
  date: vendorDetails.aaplyform,
  username:localStorage.getItem("username"),
  duty: vendorDetails.dutyHours,
  minimum_Duty: vendorDetails.minimumDutyHours,
  lunchHours: vendorDetails.lunchHours,
  ot_Applicable: vendorDetails.otapplicable,
  isShiftApplicable: vendorDetails.isShiftApplicable,
};

      const res = await fetch(
        "http://localhost:5009/api/EmployeeDetails/Insert_Salary_rate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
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
            

            <div className="floating-field">
            <input
              name="employeeId"
              placeholder=" "
              value={form.employeeId}
              onChange={handleChange}
              required
            /><label>Employee Id</label></div>
            <div className="floating-field">
            <input
              name="name"
              placeholder=" "
              value={form.name}
              onChange={handleChange}
              required
            />  <label>Name</label></div>
            <div className="floating-field">
            <input
              name="surname"
              placeholder=" "
              value={form.surname}
              onChange={handleChange}
              required
            /><label>Surname</label></div>
            <div className="floating-field">
            <input
              name="fatherName"
              placeholder=" "
              value={form.fatherName}
              onChange={handleChange}
            /><label>Father Name</label></div>

            <div className="floating-field">
            <input
              name="designation"
              placeholder=" "
              value={form.designation}
              onChange={handleChange}
              required
            /><label>Designation</label></div>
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
                required
              />
            </div>

           <div className="date-field">
            <label>Date Of Living</label>
            <input
              type="date"
              name="dateOfLeaving"
              value={form.dateOfLeaving}
              onChange={(e) => {
                handleChange(e); // existing form update
                openAssetModalOnLeaving(); // open modal
              }}
            /></div>

            <select name="gender" value={form.gender} onChange={handleChange}>
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>

            <div className="floating-field">
              <textarea
                name="address"
                placeholder=" "
                value={form.address}
                onChange={handleChange}
                 required
              />
              <label>Address</label>
            </div>
             
            <div className="floating-field">
              <textarea
                name="permanentAddress"
                placeholder=" "
                value={form.permanentAddress}
                onChange={handleChange}
              />
              <label>Permanent Address</label>
            </div>

            <div className="floating-field">
              <input
                name="panNo"
                placeholder=" "
                value={form.panNo}
                onChange={handleChange}
              />
              <label>PAN No</label>
            </div>
            <div className="floating-field">
              <input
                name="aadharNo"
                placeholder=" "
                value={form.aadharNo}
                onChange={handleChange}
              />
              <label>Aadhar No</label>
            </div>

            <div className="floating-field">
              <input
                name="pfNo"
                placeholder=" "
                value={form.pfNo}
                onChange={handleChange}
              />
              <label>PF No</label>
            </div>
            <div className="floating-field">
              <input
                name="esicNo"
                placeholder=" "
                value={form.esicNo}
                onChange={handleChange}
              />
              <label>ESIC No</label>
            </div>
              
            <div className="floating-field">
              <input
                name="uanNo"
                placeholder=" "
                value={form.uanNo}
                onChange={handleChange}
              />
              <label>UAN No</label>
            </div>

            
            <div className="floating-field">
              <input
                name="mobileNo"
                placeholder=" "
                value={form.mobileNo || ""}
                onChange={handleChange}
              />
              <label>Mobile No</label>
            </div>
            <div className="floating-field">
              <input
                name="email"
                placeholder=" "
                value={form.email}
                onChange={handleChange}
              />
              <label>Email</label>
            </div>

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
           <input
  type="text"
  name="npsDeduction"
  value={form.npsDeduction}
  onChange={handleChange}
  placeholder="Enter NPS Deduction"
/>

            <div className="floating-field">
              <input
                name="workplace"
                placeholder=" "
                value={form.workplace}
                onChange={handleChange}
                required
            />
            <label>Workplace</label>
          </div>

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
              required
            >
              <option value="">Select Department</option>

              {departments.map((d) => (
                <option key={d.id} value={d.department}>
                  {d.department}
                </option>
              ))}
            </select>

            <div className="floating-field">
              <input
                name="bankName"
                placeholder=" "
                value={form.bankName}
                onChange={handleChange}
                required
              />
              <label>Bank Name</label>
            </div>
            <div className="floating-field">
              <input
                name="bankAccount"
                placeholder=" "
                value={form.bankAccount}
                onChange={handleChange}
                required
              />
              <label>Bank Account</label>
            </div>
            <div className="floating-field">
              <input
                name="ifscCode"
                placeholder=" "

              value={form.ifscCode}
              onChange={handleChange}
              required
            /><label>IFSC Code</label></div>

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

      <Modal
        isOpen={showModal2}
        toggle={toggleModal2}
        centered
        size="lg"
        className="mobile-modal"
      >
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

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="empid"
                   value={form.employeeId}

                    readOnly
                  />
                  <label>Employee ID</label>
                </div>
               

                
                <div className="floating-field">
                  <input
                    type="date"
                    placeholder=" "
                    name="aaplyform"
                    value={vendorDetails.aaplyform}
                    onChange={handleSalaryChange}
                  />
                  <label>Apply Form</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="basic"
                    value={vendorDetails.basic || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Basic</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="hra"
                    value={vendorDetails.hra || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>HRA</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="medical"
                    value={vendorDetails.medical || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Medical</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="conveyance"
                    value={vendorDetails.conveyance || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Conveyance</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="cca"
                    value={vendorDetails.cca || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>CCA</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="other"
                    value={vendorDetails.other || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Other</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="pl"
                    value={vendorDetails.pl || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>PL</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="cl"
                    value={vendorDetails.cl || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>CL</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="sl"
                    value={vendorDetails.sl || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>SL</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="lta"
                    value={vendorDetails.lta || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>LTA</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="dutyHours"
                    value={vendorDetails.dutyHours || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Duty Hours</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="minimumDutyHours"
                    value={vendorDetails.minimumDutyHours || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Minimum Duty Hours</label>
                </div>

                <div className="floating-field">
                  <input
                    placeholder=" "
                    name="lunchHours"
                    value={vendorDetails.lunchHours || ""}
                    onChange={handleSalaryChange}
                  />
                  <label>Lunch Hours</label>
                </div>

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
            <div className="floating-field">
              <input
                type="text"
                placeholder=" "
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="search-input"
              />
              <label>Search by Employee Name</label>
            </div>
            <div className="floating-field">
              <input
                placeholder=" "
                value={searchEmployeeID}
                onChange={(e) => setSearchEmployeeID(e.target.value)}
              />
              <label>Search Employee ID</label>
            </div>
            <div className="floating-field">
              <input
                type="text"
                placeholder=" "
                value={searchWorkplace}
                onChange={(e) => setSearchWorkplace(e.target.value)}
                className="search-input"
              />
              <label>Search by Workplace</label>
            </div>

            <div className="floating-field">
              <input
                type="text"
                placeholder=" "
                value={searchcategory}
                onChange={(e) => setSearchcategory(e.target.value)}
                className="search-input"
              />
              <label>Search by Category</label>
            </div>

            <button className="btn primary" onClick={() => setCurrentPage(1)}>
              Search
            </button>

            <button
              className="btn secondary"
              onClick={() => {
                setSearchName("");
                setSearchEmployeeID("");
                setSearchWorkplace("");
                setSearchcategory("");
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
                <th>EmployeeID</th>
                <th>Employee</th>
                <th>Designation</th>
                <th>Mobile</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {paginatedEmployees.map((e, index) => (
                <tr key={index}>
                  <td>{e.id}</td>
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
                        onClick={() => loadEmployeeByEmployeeId(e.id)}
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
              className="btn primary"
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
              className="btn primary"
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
