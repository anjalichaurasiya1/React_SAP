import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5009/api",
  timeout: 10000, // Add timeout
});

// ✅ ADD THIS (VERY IMPORTANT)
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const department = localStorage.getItem("department");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (department) {
    config.headers.department = department;
  }

  return config;
});

// ================= UNIT MASTER =================

// UnitMaster get all
export const getUnit = () => API.get("/UnitMaster");
export const getAttendance = () => API.get("/AttendanceMaster");


// UnitMaster get by id
export const getUnitById = (id) => API.get(`/UnitMaster/${id}`);

//UnitMaster insert
export const saveUnit = (data) =>
  API.post("/UnitMaster/save", {
    UnitId: data.unitId,
    JobId: data.jobId,
    Unit: data.unit,
    Address: data.address,
    Phone: data.phone,
  });


//UnitMaster update
export const updateUnit = (data) =>
  API.put("/UnitMaster/update", {
    UnitId: data.unitId,
    JobId: data.jobId,
    Unit: data.unit,
    Address: data.address,
    Phone: data.phone,
  });

//UnitMaster delete
export const deleteUnit = (id) =>
  API.delete(`/UnitMaster/delete/${id}`);

// ================= ATTENDANCE MASTER =================
export const getEmployeeMonthlyAttendance = (empId, month, year) =>
  API.get(`/Attendence/monthly?empId=${empId}&month=${month}&year=${year}`);

// ================= Unit Serial Master =================
export const getUnitSerials = () => API.get("/UnitSerialMaster");

// ================= BILL MASTER API =================

// Get all clients
export const getClients = () => API.get("/Bill/GetClients");
// Add to your api.js file
export const searchBills = (params) => API.get("/Bill/Search", { params });
//export const deleteBill = (billId) => API.delete(`/Bill/Delete/${billId}`);
// Add to your api.js file
//export const searchBills = (params) => API.get("/Bill/Search", { params });
export const getBillById = (id) => API.get(`/Bill/GetById/${id}`);
export const deleteBill = (id) => API.delete(`/Bill/Delete/${id}`);
export const downloadInvoices = (data) => API.post("/Bill/DownloadInvoices", data, { responseType: 'blob' });
export const uploadInvoice = (formData) => API.post("/Bill/UploadInvoice", formData);
export const getBillCategories = () => API.get("/Bill/GetCategories");
export const generateEInvoiceBatch = (billIds) => API.post("/Bill/GenerateEInvoiceBatch", { billIds });

// Add this to your api.js file
export const getBillDetails = (billId) => API.get(`/Bill/GetBillDetails?billId=${billId}`);

// Get billing clients
export const getBillingClients = (clientId, showBranch) => 
  API.get(`/Bill/GetBillingClients?clientId=${clientId}&showBranch=${showBranch}`);

// Get consignees
export const getConsignees = (jobId) => 
  API.get(`/Bill/GetConsignees?jobId=${jobId}`);

// Get jobs for client
export const getJobs = (clientId, billingClientId, showJobId, showCompleted) => 
  API.get(`/Bill/GetJobs?clientId=${clientId}&billingClientId=${billingClientId}&showJobId=${showJobId}&showCompleted=${showCompleted}`);

// Get job sheet details
export const getJobSheet = (jobId, billId) => 
  API.get(`/Bill/GetJobSheet?jobId=${jobId}&billId=${billId}`);

// Get bill items
export const getBillItems = (billId) => 
  API.get(`/Bill/GetBillItems?billId=${billId}`);

// Get advance payments
export const getAdvancePayments = (clientId) => 
  API.get(`/Bill/GetAdvancePayments?clientId=${clientId}`);

// Get challan data
export const getChallans = (jobId, billId, filter, isKit) => 
  API.get(`/Bill/GetChallans?jobId=${jobId}&billId=${billId}&filter=${filter}&isKit=${isKit}`);

// Get challan filter
export const getChallanFilter = (jobId, billId, isKit) => 
  API.get(`/Bill/GetChallanFilter?jobId=${jobId}&billId=${billId}&isKit=${isKit}`);

// Get digital print data
export const getDigitalPrintData = (jobId) => 
  API.get(`/Bill/GetDigitalPrintData?jobId=${jobId}`);

// Get tax types
export const getTaxTypes = () => API.get("/Bill/GetTaxTypes");

// Get bill types
export const getBillTypes = () => API.get("/Bill/GetBillTypes");

// Get marketing persons
export const getMarketingPersons = () => API.get("/Bill/GetMarketingPersons");

// Get job categories
export const getJobCategories = () => API.get("/Bill/GetJobCategories");

// Get units (for despatch)
export const getUnits = () => API.get("/Bill/GetUnits");

// Get states
export const getStates = () => API.get("/Bill/GetStates");

// Get client details
export const getClientDetails = (clientId) => 
  API.get(`/Bill/GetClientDetails?clientId=${clientId}`);

// Get job details
export const getJobDetails = (jobId, type) => 
  API.get(`/Bill/GetJobDetails?jobId=${jobId}&type=${type}`);

// Save bill
export const saveBill = (formData) => 
  API.post("/Bill/Save", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });

// Add item to bill
export const addToBill = (data) => 
  API.post("/Bill/AddToBill", data);

// Delete bill item
export const deleteBillItem = (billItemId, billId) => 
  API.delete(`/Bill/DeleteBillItem?billItemId=${billItemId}&billId=${billId}`);

// Link challans to bill
export const linkChallans = (data) => 
  API.post("/Bill/LinkChallans", data);

// Generate e-invoice
export const generateEInvoice = (billId) => 
  API.post(`/Bill/GenerateEInvoice?billId=${billId}`);

// Print bill
export const printBill = (billId, printType, isExcisable, isKit, isYCMU, isLTBill) => 
  API.get(`/Bill/PrintBill?billId=${billId}&printType=${printType}&isExcisable=${isExcisable}&isKit=${isKit}&isYCMU=${isYCMU}&isLTBill=${isLTBill}`, {
    responseType: 'blob'
  });

// Print bulk job report
export const printBulkJobReport = (billId, isExcisable) => API.get(`/Bill/PrintBulkJobReport?billId=${billId}&isExcisable=${isExcisable}`, { responseType: 'blob' });

// Get other jobs
export const getOtherJobs = (clientId, billingClientId, showJobId) => API.get(`/Bill/GetOtherJobs?clientId=${clientId}&billingClientId=${billingClientId}&showJobId=${showJobId}`);

// Check job quantity
export const checkJobQuantity = (jobId, quantity, billedQty, isIndependent, jobSheetDetailId) =>  API.get(`/Bill/CheckJobQuantity?jobId=${jobId}&quantity=${quantity}&billedQty=${billedQty}&isIndependent=${isIndependent}&jobSheetDetailId=${jobSheetDetailId}`);

// Get kit jobs
export const getKitJobs = (clientId) =>  API.get(`/Bill/GetKitJobs?clientId=${clientId}`);

// Update kit status
export const updateKitStatus = (billId) =>   API.put(`/Bill/UpdateKitStatus?billId=${billId}`);

// Get unbilled jobs
export const getUnbilledJobs = (clientId) =>  API.get(`/Bill/GetUnbilledJobs?clientId=${clientId}`);

// Export challans to excel
export const exportChallansToExcel = (jobId) => 
  API.get(`/Bill/ExportChallansToExcel?jobId=${jobId}`, {
    responseType: 'blob'
  });

// Get invoice e-invoice status
export const getEInvoiceStatus = (billId) => 
  API.get(`/Bill/GetEInvoiceStatus?billId=${billId}`);

// Get challan details for job
export const getChallanDetails = (jobId) => 
  API.get(`/Bill/GetChallanDetails?jobId=${jobId}`);