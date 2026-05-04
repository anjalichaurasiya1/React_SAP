import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Spinner,
  Table,
  Alert,
  Row,
  Col
} from "reactstrap";
import * as billService from "../../utils/api";
import "../examples/VendorMaster.css";


export default function BillMaster() {
  // Tab state
  const [activeTab, setActiveTab] = useState("form");
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  
  // Dropdown data
  const [clients, setClients] = useState([]);
  const [billingClients, setBillingClients] = useState([]);
  const [consignees, setConsignees] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [otherJobs, setOtherJobs] = useState([]);
  const [taxTypes, setTaxTypes] = useState([]);
  const [marketingPersons, setMarketingPersons] = useState([]);
  const [jobCategories, setJobCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [states, setStates] = useState([]);
  const [kitJobs, setKitJobs] = useState([]);
  const [billList, setBillList] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Grid data
  const [jobSheetData, setJobSheetData] = useState([]);
  const [billItems, setBillItems] = useState([]);
  const [advancePayments, setAdvancePayments] = useState([]);
  const [challanData, setChallanData] = useState([]);
  const [digitalPrintData, setDigitalPrintData] = useState([]);
  const [challanFilter, setChallanFilter] = useState([]);
  
  // Modal states
  const [showChallanModal, setShowChallanModal] = useState(false);
  const [showDigitalModal, setShowDigitalModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showExcisableModal, setShowExcisableModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEInvoiceResultModal, setShowEInvoiceResultModal] = useState(false);
  const [showShipModal, setShowShipModal] = useState(false);
  
  // Checkbox states
  const [showJobId, setShowJobId] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showInvoiceDate, setShowInvoiceDate] = useState(false);
  const [showDespatchDate, setShowDespatchDate] = useState(false);
  const [isYCMUInvoice, setIsYCMUInvoice] = useState(false);
  const [isLTInvoice, setIsLTInvoice] = useState(false);
  const [isKit, setIsKit] = useState(false);
  const [showBranch, setShowBranch] = useState(false);
  const [isCumulativeBill, setIsCumulativeBill] = useState(false);
  const [isExcisable, setIsExcisable] = useState(false);
  const [selectedChallans, setSelectedChallans] = useState([]);
  const [printType, setPrintType] = useState("WORD");
  const [errorMessage, setErrorMessage] = useState("");
  const [clientDetails, setClientDetails] = useState({
    tinNo: "",
    panNo: "",
    creditDays: "",
    gstNo: ""
  });
  
  // Search filters for bill list
  const [searchClient, setSearchClient] = useState("");
  const [searchInvoiceFrom, setSearchInvoiceFrom] = useState("");
  const [searchInvoiceTo, setSearchInvoiceTo] = useState("");
  const [searchDateFrom, setSearchDateFrom] = useState("");
  const [searchDateTo, setSearchDateTo] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [showPendingEInvoice, setShowPendingEInvoice] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [selectedBills, setSelectedBills] = useState([]);
  const [uploadBillId, setUploadBillId] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [eInvoiceResults, setEInvoiceResults] = useState([]);
  
  // Form state
  const [form, setForm] = useState({
    id: 0,
    clientId: "",
    jobId: "",
    billingClientId: "",
    consigneeId: "",
    consigneeAddress: "",
    typeId: "INVOICE",
    jobName: "",
    referenceNo: "",
    size: "",
    pages: "",
    categoryId: "",
    hsnCode: "",
    paper: "",
    finish: "",
    printing: "",
    color: "",
    orderNo: "",
    quantity: "",
    complimentaryQty: "",
    rateType: "0",
    rate: "",
    amount: "",
    taxType: "",
    tax: "",
    date: new Date().toISOString().split('T')[0],
    orderDate: new Date().toISOString().split('T')[0],
    creditDays: "",
    marketingPersonId: "",
    advanceAmount: "",
    mergeWith: "",
    remarks: "",
    jobRemarks: "",
    exciseDuty: "",
    educationCess: "",
    shEduCess: "",
    jobIds: "",
    selectedFile: null,
    fileName: "",
    invoiceNo: "",
    mainRate: "",
    rateApproved: "",
    despatchQty: "",
    ackQty: "",
    printMachine: "0",
    otherJobId: "",
    pinCode: "",
    state: "",
    stateCode: "",
    unitId: "",
    showDates: 0,
    taxSubType: ""
  });

  // Default tax types to use if API fails
  const defaultTaxTypes = [
    "INTRA-STATE GST",
    "INTER-STATE GST",
    "INCLUSIVE VAT TAX",
    "NIL VAT",
    "NIL VAT (Schedule A of MVAT ACT)"
  ];

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Calculate amount when rate, quantity or rate type changes
  useEffect(() => {
    calculateAmount();
  }, [form.rate, form.quantity, form.rateType]);

  const loadInitialData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Load clients
      const clientsRes = await billService.getClients().catch(err => {
        console.error("Clients error:", err);
        return { data: [] };
      });
      setClients(clientsRes.data || []);
      
      // Load tax types with fallback
      let taxData = [];
      try {
        const taxRes = await billService.getTaxTypes();
        taxData = taxRes.data || [];
      } catch (err) {
        console.warn("Tax types table not found, using defaults");
        taxData = defaultTaxTypes.map(name => ({ name }));
      }
      setTaxTypes(taxData);
      
      // Load marketing persons
      const marketingRes = await billService.getMarketingPersons().catch(err => {
        console.error("Marketing persons error:", err);
        return { data: [] };
      });
      setMarketingPersons(marketingRes.data || []);
      
      // Load job categories
      const categoriesRes = await billService.getJobCategories().catch(err => {
        console.error("Job categories error:", err);
        return { data: [] };
      });
      setJobCategories(categoriesRes.data || []);
      
      // Load units
      const unitsRes = await billService.getUnits().catch(err => {
        console.error("Units error:", err);
        return { data: [] };
      });
      setUnits(unitsRes.data || []);
      
      // Load states
      const statesRes = await billService.getStates().catch(err => {
        console.error("States error:", err);
        return { data: [] };
      });
      setStates(statesRes.data || []);
      
      // Set categories with unique values
      const uniqueCategories = [...new Set([
        "ANNUAL REPORT", "APPLICATION FORM-IPO", "APPLICATION FORM-ASBA", 
        "APPLICATION FORM-NRI", "APPLICATION FORM-ONLINE", "APPLICATION FORM-NRI ASBA",
        "APPLICATION FORM-MUTUAL FUND", "BANNER", "BOOKS", "CATALOGE", "ECS", 
        "ENVELOPE", "FINAL RHP", "LEAFLETS", "NOTICE", "POSTER", "REFUND ORDER", "RHP", "OTHERS"
      ])];
      setCategories(uniqueCategories);
      
      // Check URL params for editing
      const urlParams = new URLSearchParams(window.location.search);
      const billId = urlParams.get('id');
      if (billId) {
        await loadBillForEdit(billId);
        setActiveTab("form");
      }
      
    } catch (error) {
      console.error("Error loading initial data:", error);
      setError("Failed to load initial data. Please check API connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadBillList = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (searchClient) params.clientId = searchClient;
      if (searchInvoiceFrom) params.invoiceFrom = searchInvoiceFrom;
      if (searchInvoiceTo) params.invoiceTo = searchInvoiceTo;
      if (searchDateFrom) params.fromDate = searchDateFrom;
      if (searchDateTo) params.toDate = searchDateTo;
      if (searchCategory) params.category = searchCategory;
      params.showPendingEinvoice = showPendingEInvoice ? 1 : 0;
      
      const response = await billService.searchBills(params);
      setBillList(response.data || []);
    } catch (error) {
      console.error("Error loading bill list:", error);
      setBillList([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBillForEdit = async (billId) => {
    try {
      const response = await billService.getBillById(billId);
      const billData = response.data;
      
      if (billData) {
        setForm(prev => ({
          ...prev,
          id: billData.id,
          clientId: billData.clientId,
          billingClientId: billData.billingClient,
          jobName: billData.jobName || "",
          referenceNo: billData.referenceNo || "",
          quantity: billData.qty || "",
          rate: billData.rate || "",
          amount: billData.amount || "",
          tax: billData.tax || "",
          taxType: billData.taxType || "",
          creditDays: billData.creditDays || "",
          marketingPersonId: billData.marketingPerson || "",
          date: billData.date?.split('T')[0] || new Date().toISOString().split('T')[0],
          orderDate: billData.orderDate?.split('T')[0] || new Date().toISOString().split('T')[0],
          invoiceNo: billData.invoiceNo || "",
          remarks: billData.remark || "",
          size: billData.size || "",
          pages: billData.pages || "",
          paper: billData.paper || "",
          finish: billData.finish || "",
          printing: billData.printing || "",
          color: billData.color || "",
          orderNo: billData.orderNo || "",
          complimentaryQty: billData.complimentaryQty || "",
          hsnCode: billData.hsnCode || "",
          rateType: billData.rateType === "Rate Per Copy" ? "1" : billData.rateType === "Rate Per LOT" ? "2" : billData.rateType === "Rate Per 1000 Copy" ? "3" : "0"
        }));
        
        if (billData.isExcisable === 1) setIsExcisable(true);
        if (billData.isKit === 1) setIsKit(true);
        if (billData.billType === "CUMULATIVE") setIsCumulativeBill(true);
        
        const itemsRes = await billService.getBillItems(billId);
        setBillItems(itemsRes.data || []);
        
        if (billData.clientId) {
          const clientRes = await billService.getClientDetails(billData.clientId);
          if (clientRes.data) {
            setClientDetails({
              tinNo: clientRes.data.tinNo || clientRes.data.gstNo || "",
              panNo: clientRes.data.panNo || "",
              creditDays: clientRes.data.creditPeriod || "",
              gstNo: clientRes.data.gstNo || clientRes.data.tinNo || ""
            });
          }
        }
      }
    } catch (error) {
      console.error("Error loading bill for edit:", error);
    }
  };

  const loadKitJobs = async () => {
    try {
      const kitRes = await billService.getKitJobs(form.clientId);
      setKitJobs(kitRes.data || []);
      setJobs([]);
    } catch (error) {
      console.error("Error loading kit jobs:", error);
      setKitJobs([]);
    }
  };

  const calculateAmount = () => {
    const rate = parseFloat(form.rate) || 0;
    const qty = parseFloat(form.quantity) || 0;
    let amount = 0;

    if (form.rateType === "1") {
      amount = rate * qty;
    } else if (form.rateType === "2") {
      amount = rate;
    } else if (form.rateType === "3") {
      amount = (rate * qty) / 1000;
    }

    setForm(prev => ({ ...prev, amount: amount.toFixed(2) }));
  };

  const handleClientChange = async (e) => {
    const clientId = e.target.value;
    setForm(prev => ({ ...prev, clientId, jobId: "" }));
    
    if (clientId && clientId !== "0") {
      setIsLoading(true);
      try {
        const clientDetailsRes = await billService.getClientDetails(clientId);
        const details = clientDetailsRes.data;
        setClientDetails({
          tinNo: details?.tinNo || details?.gstNo || "NA",
          panNo: details?.panNo || "NA",
          creditDays: details?.creditPeriod || "",
          gstNo: details?.gstNo || details?.tinNo || ""
        });
        setForm(prev => ({ ...prev, creditDays: details?.creditPeriod || "" }));
        
        const billingRes = await billService.getBillingClients(clientId, showBranch);
        setBillingClients(billingRes.data || []);
        
        if (billingRes.data && billingRes.data.length > 0) {
          const defaultBilling = billingRes.data.find(b => b.clientId == clientId);
          if (defaultBilling) {
            setForm(prev => ({ ...prev, billingClientId: defaultBilling.clientId.toString() }));
          }
        }
        
        // Load jobs with error handling
        await loadJobs(clientId);
        
        const advanceRes = await billService.getAdvancePayments(clientId);
        setAdvancePayments(advanceRes.data || []);
        
        await loadOtherJobs(clientId);
        
      } catch (error) {
        console.error("Error loading client data:", error);
        setError("Failed to load client data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    } else {
      setClientDetails({ tinNo: "", panNo: "", creditDays: "", gstNo: "" });
      setBillingClients([]);
      setJobs([]);
      setKitJobs([]);
      setOtherJobs([]);
      setAdvancePayments([]);
    }
  };

 const loadJobs = async (clientId) => {
  try {
    const jobsRes = await billService.getJobs(
      clientId, 
      form.billingClientId || 0, 
      0,
      showJobId ? 1 : 0
    );
    
    // Ensure each job has a numeric jobid
    const jobsData = (jobsRes.data || []).map(job => ({
      ...job,
     jobid: job.jobid ? Number(job.jobid) : null  // Convert to number if it comes as string
    }));
    setJobs(jobsData);
  } catch (error) {
    console.error("Error loading jobs:", error);
    setJobs([]);
  }
};

  const loadOtherJobs = async (clientId) => {
  try {
    const jobsRes = await billService.getOtherJobs(
      clientId, 
      0,
      form.billingClientId || 0, 
      showJobId
    );
    
    const jobsData = (jobsRes.data || []).map(job => ({
      ...job,
     jobid: job.jobid ? Number(job.jobid) : null
    }));
    setOtherJobs(jobsData);
  } catch (error) {
    console.error("Error loading other jobs:", error);
    setOtherJobs([]);
  }
};

  // MAIN JOB SELECTION HANDLER - Replicates ASP.NET ddljob_SelectedIndexChanged
  const handleJobChange = async (e) => {
 const jobId = e.target.value ? Number(e.target.value) : "";
    setForm(prev => ({ ...prev, jobId }));
    
    // Reset validation flags
    // In ASP.NET: txtActionResult.Value = "NO"; txtPopupComes.Value = "NO";
    
    if (jobId && jobId !== "0") {
      setIsLoading(true);
      try {
        // Get job type based on kit checkbox
        const jobType = isKit ? "KIT" : "JOB";
        const jobRes = await billService.getJobDetails(jobId, jobType);
        const jobData = jobRes.data;
        
        if (jobData) {
          // Check excisable compatibility with existing bill items
          // This replicates the ASP.NET logic:
          // if (dgbill.Items.Count > 0 && txtExcisable.Value == "No") and job is excisable
          if (billItems.length > 0 && isExcisable === false) {
            if (jobData.isExcisable === "1") {
              alert("This Job Is Excisable. You Can not Add Excisable and Non Excisable job in one Bill.");
              setIsLoading(false);
              return;
            }
          }
          // if (dgbill.Items.Count > 0 && txtExcisable.Value == "Yes") and job is non-excisable
          else if (billItems.length > 0 && isExcisable === true) {
            if (jobData.isExcisable === "0") {
              alert("This Job Is NonExcisable. You Can not Add Excisable and Non Excisable job in One Bill.");
              setIsLoading(false);
              return;
            }
          }
          
          // Populate form fields from job data
         setForm(prev => ({
  ...prev,
  jobName: jobData.name ?? jobData.Name ?? "",
  pages: jobData.pages ?? jobData.Pages ?? "",
  size: jobData.size ?? jobData.Size ?? "",
  paper: jobData.paper ?? jobData.Paper ?? "",
  finish: jobData.finish ?? jobData.Finish ?? "",
  printing: jobData.printing ?? jobData.Printing ?? "",
  color: jobData.colour ?? jobData.Colour ?? "",
  quantity: jobData.qty ?? jobData.Qty ?? "",
  orderNo: jobData.pono ?? jobData.Pono ?? "",
  rate: jobData.jobrate ?? jobData.Jobrate ?? "",
  mainRate: `Rs. ${jobData.rate ?? jobData.Rate ?? 0}`,
  rateApproved: jobData.rateApproval ?? jobData.RateApproval ?? "",
  hsnCode: jobData.hsnCode ?? jobData.HsnCode ?? "",
  tax: jobData.taxRate ?? jobData.TaxRate ?? "",
  jobRemarks: jobData.remark ?? jobData.Remark ?? "",
  exciseDuty: jobData.exciseRate ?? jobData.ExciseRate ?? "",
  educationCess: jobData.educationCess ?? jobData.Educationcess ?? "",
  shEduCess: jobData.shEduCess ?? jobData.ShEduCess ?? ""
}));
          
          // Set category if available
          if (jobData.category) {
            setForm(prev => ({ ...prev, categoryId: jobData.category }));
          }
          
          // Reset excise details visibility
          // In ASP.NET: trDuty.Visible = false; trShEdu.Visible = false; trHead.Visible = false;
          // txtEducationCess.Text = ""; txtExciseDutty.Text = ""; txtSHEduCess.Text = "";
          // txtExcisable.Value = "No";
          setIsExcisable(false);
          setForm(prev => ({
            ...prev,
            exciseDuty: "",
            educationCess: "",
            shEduCess: ""
          }));
          
          // Show excisable modal if job is excisable
          if (jobData.isExcisable === "1") {
            setShowExcisableModal(true);
          }
          
          // Clear other job selection
          setForm(prev => ({ ...prev, otherJobId: "" }));
          
          // Load challan details for despatch and ack qty
          const challanDetailsRes = await billService.getChallanDetails(jobId);
          if (challanDetailsRes.data) {
            setForm(prev => ({
              ...prev,
              despatchQty: challanDetailsRes.data.totalChallanQty || "",
              ackQty: challanDetailsRes.data.ackChallanQty || ""
            }));
          }
          
          // Load job sheet details - This is the BINDJOBSHEETDETAILS function
          await loadJobSheet(jobId);
          
          // Load challans
          await loadChallans(jobId);
          
          // Load digital print data
          //await loadDigitalPrintData(jobId);
          
          // Load consignee details
          const consigneeRes = await billService.getConsignees(jobId);
          setConsignees(consigneeRes.data || []);
          
          // Reset other job dropdown selection
          // In ASP.NET: ddlOtherjob.ClearSelection();
        }
      } catch (error) {
        console.error("Error loading job details:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // LOAD JOB SHEET - Replicates BindJobSheetDetails function
  const loadJobSheet = async (jobId) => {
    try {
      const jobSheetRes = await billService.getJobSheet(jobId, form.id);
      setJobSheetData(jobSheetRes.data || []);
      
      // Auto-generate remarks from job sheet (like ASP.NET)
      // In ASP.NET: string str = ""; for loop to build remark
      if (jobSheetRes.data && jobSheetRes.data.length > 0 && !form.id) {
        let remark = "";
        jobSheetRes.data.forEach(item => {
          if (item.pages) remark += `${item.pages} ${item.sectionName || ""} pages printed on `;
          if (item.gsm) remark += `${item.gsm} Gsm `;
          if (item.paper) remark += `${item.paper} in `;
          if (item.colour) remark += `${item.colour} colour and `;
        });
        // Remove trailing " and " and add finish if available
        remark = remark.substring(0, remark.length - 5);
        if (form.finish) remark += ` with ${form.finish}`;
        setForm(prev => ({ ...prev, remarks: remark }));
      }
    } catch (error) {
      console.error("Error loading job sheet:", error);
    }
  };

  const loadChallans = async (jobId) => {
    try {
      const challanRes = await billService.getChallans(jobId, form.id, "", isKit ? 1 : 0);
      setChallanData(challanRes.data || []);
      
      const filterRes = await billService.getChallanFilter(jobId, form.id, isKit ? 1 : 0);
      setChallanFilter(filterRes.data || []);
    } catch (error) {
      console.error("Error loading challans:", error);
    }
  };

  // const loadDigitalPrintData = async (jobId) => {
  //   try {
  //     const digitalRes = await billService.getDigitalPrintData(jobId);
  //     setDigitalPrintData(digitalRes.data || []);
      
  //     if (digitalRes.data && digitalRes.data.length > 0 && form.printing === "DIGITAL") {
  //       setShowDigitalModal(true);
  //     }
  //   } catch (error) {
  //     console.error("Error loading digital print data:", error);
  //   }
  // };

  const loadBillItems = async () => {
    if (form.id) {
      try {
        const billItemsRes = await billService.getBillItems(form.id);
        setBillItems(billItemsRes.data || []);
      } catch (error) {
        console.error("Error loading bill items:", error);
      }
    }
  };

  const handleBillingClientChange = async (e) => {
    const billingClientId = e.target.value;
    setForm(prev => ({ ...prev, billingClientId }));
    
    if (billingClientId && billingClientId !== "0") {
      try {
        const clientDetailsRes = await billService.getClientDetails(billingClientId);
        const details = clientDetailsRes.data;
        setClientDetails(prev => ({
          ...prev,
          tinNo: details?.tinNo || details?.gstNo || "",
          panNo: details?.panNo || "",
          gstNo: details?.gstNo || details?.tinNo || ""
        }));
        
        if (details?.gstNo && details.gstNo.substring(0, 2) === "27") {
          setForm(prev => ({ ...prev, taxType: "INTRA-STATE GST" }));
        } else if (details?.gstNo) {
          setForm(prev => ({ ...prev, taxType: "INTER-STATE GST" }));
        }
        
        await loadJobs(form.clientId);
        await loadOtherJobs(form.clientId);
      } catch (error) {
        console.error("Error loading billing client:", error);
      }
    }
  };

  const handleShowJobIdChange = async (e) => {
    const checked = e.target.checked;
    setShowJobId(checked);
    
    if (form.clientId && form.clientId !== "0" && !isKit) {
      setIsLoading(true);
      try {
        const jobsRes = await billService.getJobs(
          form.clientId, 
          form.billingClientId || 0, 
          0,
          checked ? 1 : 0
        ).catch(err => ({ data: [] }));
       const jobsData = (jobsRes.data || []).map(job => ({
  jobid: job.JobId ?? job.jobId ?? job.jobid,   // ✅ NO default 0
  name: job.Name ?? job.name ?? ""
}));

setJobs(jobsData);

setJobs(jobsData);
        
        const otherJobsRes = await billService.getOtherJobs(
          form.clientId, 
          0,
          form.billingClientId || 0, 
          checked
        ).catch(err => ({ data: [] }));
        setOtherJobs(otherJobsRes.data || []);
      } catch (error) {
        console.error("Error reloading jobs:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKitChange = async (e) => {
    const checked = e.target.checked;
    setIsKit(checked);
    setForm(prev => ({ ...prev, jobId: "" }));
    
    if (form.clientId && form.clientId !== "0") {
      setIsLoading(true);
      try {
        if (checked) {
          const kitRes = await billService.getKitJobs(form.clientId).catch(err => ({ data: [] }));
          setKitJobs(kitRes.data || []);
          setJobs([]);
        } else {
          await loadJobs(form.clientId);
          await loadOtherJobs(form.clientId);
          setKitJobs([]);
        }
      } catch (error) {
        console.error("Error toggling kit mode:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleTaxTypeChange = (e) => {
    const taxType = e.target.value;
    setForm(prev => ({ ...prev, taxType }));
    
    if (taxType === "INCLUSIVE VAT TAX" || 
        taxType === "NIL VAT" || 
        taxType === "NIL VAT (Schedule A of MVAT ACT)") {
      setForm(prev => ({ ...prev, tax: "0" }));
    }
  };

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setForm(prev => ({ ...prev, categoryId }));
    
    const selectedCategory = jobCategories.find(cat => cat.category === categoryId);
    if (selectedCategory) {
      setForm(prev => ({
        ...prev,
        hsnCode: selectedCategory.hsnCode?.toString() || "",
        tax: selectedCategory.gstrate?.toString() || ""
      }));
    }
  };

  const addToBill = async (jobSheetItem) => {
    if (!form.id) {
      alert("Please save the bill first before adding items");
      return;
    }
    
    setIsLoading(true);
    try {
      const data = {
        billId: form.id,
        jobSheetDetailId: jobSheetItem.id,
        quantity: jobSheetItem.qty - (jobSheetItem.billedQty || 0),
        rate: jobSheetItem.rate,
        grossAmount: (jobSheetItem.qty - (jobSheetItem.billedQty || 0)) * jobSheetItem.rate,
        jobName: jobSheetItem.sectionName,
        size: jobSheetItem.size,
        pages: jobSheetItem.pages,
        paper: jobSheetItem.paper,
        finish: form.finish,
        printing: form.printing,
        cover: form.color,
        jobId: form.jobId,
        rateType: form.rateType === "1" ? "Rate Per Copy" : form.rateType === "2" ? "Rate Per LOT" : "Rate Per 1000 Copy",
        taxType: form.taxType,
        tax: form.tax,
        remark: form.remarks,
        category: jobSheetItem.category,
        hsnCode: jobSheetItem.hsnCode
      };
      
      await billService.addToBill(data);
      await loadBillItems();
      await loadJobSheet(form.jobId);
      alert("Item added to bill successfully");
    } catch (error) {
      console.error("Error adding to bill:", error);
      alert("Failed to add item to bill");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteBillItem = async (billItemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    
    setIsLoading(true);
    try {
      await billService.deleteBillItem(billItemId, form.id);
      await loadBillItems();
      alert("Item deleted successfully");
    } catch (error) {
      console.error("Error deleting bill item:", error);
      alert("Failed to delete item");
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    if (!form.clientId || form.clientId === "0") {
      alert("Select Client!");
      return false;
    }
    if (!form.jobName) {
      alert("Enter Job Name!");
      return false;
    }
    if (!form.typeId || form.typeId === "0") {
      alert("Select Type!");
      return false;
    }
    if (form.typeId === "OTHER" && !form.referenceNo) {
      alert("Please enter reference no!");
      return false;
    }
    if (!form.quantity) {
      alert("Enter Quantity!");
      return false;
    }
    if (!form.rateType || form.rateType === "0") {
      alert("Select Rate Type!");
      return false;
    }
    if (form.rateType !== "2" && !form.rate) {
      alert("Enter Rate!");
      return false;
    }
    if (!form.amount) {
      alert("Enter Amount!");
      return false;
    }
    if (!form.tax) {
      alert("Enter Tax!");
      return false;
    }
    if (!form.taxType || form.taxType === "0") {
      alert("Select Tax Type!");
      return false;
    }
    if (!form.creditDays) {
      alert("Enter Credit Days!");
      return false;
    }
    if (!form.marketingPersonId || form.marketingPersonId === "0") {
      alert("Select Marketing Person!");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    setIsSaving(true);
    try {
      
      const formData = new FormData();
      
   Object.keys(form).forEach(key => {
  let value = form[key];

  // 🔥 skip empty values completely
  if (value === "" || value === null || value === undefined) {
    return; // ❗ DO NOT append
  }

  // convert numeric fields
  if (["unitId", "hsnCode", "mergeWith", "shEduCess", "exciseDuty"].includes(key)) {
    value = Number(value);
  }

  formData.append(key, value);
});
      
      if (form.selectedFile) {
        formData.append("file", form.selectedFile);
        formData.append("fileName", form.selectedFile.name);
      }
      
      formData.append("chkDates", showDespatchDate ? "true" : "false");
      formData.append("chkBillDate", showInvoiceDate ? "true" : "false");
      formData.append("chkYcmu", isYCMUInvoice ? "true" : "false");
      formData.append("chkLTBill", isLTInvoice ? "true" : "false");
      formData.append("chkCompleted", showCompleted ? "true" : "false");
      formData.append("chkBranch", showBranch ? "true" : "false");
      formData.append("chkKit", isKit ? "true" : "false");
      formData.append("chkBillType", isCumulativeBill ? "true" : "false");
      formData.append("chkcheck", showJobId ? "true" : "false");
      
      const response = await billService.saveBill(formData);
      const result = response.data;
      
      if (result.billId) {
        setForm(prev => ({ ...prev, id: result.billId, invoiceNo: result.invoiceNo }));
        await loadBillItems();
        
        if (isKit) {
          await billService.updateKitStatus(result.billId);
        }
        
        await loadChallans(form.jobId);
        setShowChallanModal(true);
        
        alert("Bill saved successfully");
        await loadBillList();
      } else {
        alert(result.message || "Save failed");
      }
    } catch (error) {
      console.error("Error saving bill:", error);
      alert("Server error while saving");
    } finally {
      setIsSaving(false);
    }
  };

  const linkChallansToBill = async () => {
    setIsLoading(true);
    try {
      const data = {
        billId: form.id,
        challanIds: selectedChallans.join(","),
        clientId: form.clientId,
        pinCode: form.pinCode,
        state: form.state,
        stateCode: form.stateCode,
        unitId: form.unitId
      };
      
      await billService.linkChallans(data);
      alert("Challans linked successfully");
      setShowChallanModal(false);
    } catch (error) {
      console.error("Error linking challans:", error);
      alert("Failed to link challans");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = async (billId, isExcisableFlag, isKitFlag) => {
    try {
      const response = await billService.printBill(
        billId,
        printType,
        isExcisableFlag,
        isKitFlag,
        isYCMUInvoice,
        isLTInvoice
      );
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error printing bill:", error);
      alert("Failed to print bill");
    }
  };

  const handleBulkPrint = async () => {
    if (!form.id) {
      alert("Please save the bill first");
      return;
    }
    
    try {
      const response = await billService.printBulkJobReport(form.id, isExcisable);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error printing bulk report:", error);
      alert("Failed to print bulk report");
    }
  };

  const generateEInvoice = async (billId, invoiceNo, clientName, amount) => {
    try {
      const response = await billService.generateEInvoice(billId);
      const data = response.data;
      
      const result = {
        invoiceNo: invoiceNo,
        client: clientName,
        amount: amount,
        status: data.status === "SUCCESS" ? "SUCCESS" : "ERROR",
        description: data.status === "SUCCESS" ? data.irn : data.errorDetails
      };
      
      setEInvoiceResults(prev => [...prev, result]);
    } catch (error) {
      console.error("Error generating e-invoice:", error);
      setEInvoiceResults(prev => [...prev, {
        invoiceNo: invoiceNo,
        client: clientName,
        amount: amount,
        status: "ERROR",
        description: error.message
      }]);
    }
  };

  const generateMultipleEInvoices = async () => {
    if (selectedBills.length === 0) {
      alert("Please select at least one bill");
      return;
    }
    
    setEInvoiceResults([]);
    setIsLoading(true);
    
    for (const billId of selectedBills) {
      const bill = billList.find(b => b.id === billId);
      if (bill) {
        await generateEInvoice(billId, bill.invoiceNo, bill.clientName, bill.amount);
      }
    }
    
    setIsLoading(false);
    setShowEInvoiceResultModal(true);
  };

  const downloadInvoices = async () => {
    if (selectedBills.length === 0) {
      alert("Please select at least one bill");
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await billService.downloadInvoices({ billIds: selectedBills });
      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoices_${new Date().toISOString().slice(0, 19)}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading invoices:", error);
      alert("Failed to download invoices");
    } finally {
      setIsLoading(false);
    }
  };

  const uploadInvoice = async () => {
    if (!uploadFile) {
      alert("Please select a file to upload");
      return;
    }
    
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("billId", uploadBillId);
      
      await billService.uploadInvoice(formData);
      alert("Invoice uploaded successfully");
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadBillId(null);
      await loadBillList();
    } catch (error) {
      console.error("Error uploading invoice:", error);
      alert("Failed to upload invoice");
    } finally {
      setIsLoading(false);
    }
  };

  const addOtherJob = () => {
    if (form.otherJobId && form.otherJobId !== "0") {
      const existingJobs = form.jobIds ? form.jobIds.split(",") : [];
      if (!existingJobs.includes(form.otherJobId)) {
        const newJobIds = existingJobs.length ? [...existingJobs, form.otherJobId].join(",") : form.otherJobId;
        setForm(prev => ({ ...prev, jobIds: newJobIds }));
      } else {
        alert(`${form.otherJobId} is already added in the list.`);
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm(prev => ({
        ...prev,
        selectedFile: file,
        fileName: file.name
      }));
    }
  };

  const handleAdvanceSelect = () => {
    let totalAmount = 0;
    
    advancePayments.forEach(payment => {
      const checkbox = document.getElementById(`advance_${payment.id}`);
      if (checkbox && checkbox.checked) {
        totalAmount += parseFloat(payment.amount || 0);
      }
    });
    
    setForm(prev => ({ ...prev, advanceAmount: totalAmount.toString() }));
    setShowAdvanceModal(false);
  };

  const clearForm = () => {
    setForm({
      id: 0,
      clientId: "",
      jobId: "",
      billingClientId: "",
      consigneeId: "",
      consigneeAddress: "",
      typeId: "INVOICE",
      jobName: "",
      referenceNo: "",
      size: "",
      pages: "",
      categoryId: "",
      hsnCode: "",
      paper: "",
      finish: "",
      printing: "",
      color: "",
      orderNo: "",
      quantity: "",
      complimentaryQty: "",
      rateType: "0",
      rate: "",
      amount: "",
      taxType: "",
      tax: "",
      date: new Date().toISOString().split('T')[0],
      orderDate: new Date().toISOString().split('T')[0],
      creditDays: "",
      marketingPersonId: "",
      advanceAmount: "",
      mergeWith: "",
      remarks: "",
      jobRemarks: "",
      exciseDuty: "",
      educationCess: "",
      shEduCess: "",
      jobIds: "",
      selectedFile: null,
      fileName: "",
      invoiceNo: "",
      mainRate: "",
      rateApproved: "",
      despatchQty: "",
      ackQty: "",
      printMachine: "0",
      otherJobId: "",
      pinCode: "",
      state: "",
      stateCode: "",
      unitId: "",
      showDates: 0,
      taxSubType: ""
    });
    setBillItems([]);
    setJobSheetData([]);
    setSelectedChallans([]);
    setIsExcisable(false);
    setShowChallanModal(false);
    setShowDigitalModal(false);
    setShowCompleted(false);
    setShowInvoiceDate(false);
    setShowDespatchDate(false);
    setIsYCMUInvoice(false);
    setIsLTInvoice(false);
    setIsKit(false);
    setShowBranch(false);
    setIsCumulativeBill(false);
    setShowJobId(false);
    setClientDetails({
      tinNo: "",
      panNo: "",
      creditDays: "",
      gstNo: ""
    });
  };

  const editBill = (bill) => {
    loadBillForEdit(bill.id);
    setActiveTab("form");
  };

  const deleteBill = async (billId) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;
    
    try {
      await billService.deleteBill(billId);
      alert("Bill deleted successfully");
      await loadBillList();
    } catch (error) {
      console.error("Error deleting bill:", error);
      alert("Failed to delete bill");
    }
  };

  const toggleBillSelection = (billId) => {
    setSelectedBills(prev => 
      prev.includes(billId) 
        ? prev.filter(id => id !== billId)
        : [...prev, billId]
    );
  };

  const toggleAllBills = () => {
    if (selectedBills.length === billList.length && billList.length > 0) {
      setSelectedBills([]);
    } else {
      setSelectedBills(billList.map(b => b.id));
    }
  };

  const handlePageSizeChange = (e) => {
    setPageSize(parseInt(e.target.value));
    loadBillList();
  };

  const handleSearch = () => {
    loadBillList();
  };

  const handleClearSearch = () => {
    setSearchClient("");
    setSearchInvoiceFrom("");
    setSearchInvoiceTo("");
    setSearchDateFrom("");
    setSearchDateTo("");
    setSearchCategory("");
    setShowPendingEInvoice(false);
    loadBillList();
  };

  return (
    <div className="vendor-container">
      <h2 className="page-title">Bill Master</h2>

      <div className="tab-header">
        <button
          className={activeTab === "form" ? "tab active" : "tab"}
          onClick={() => setActiveTab("form")}
        >
          Add / Edit Bill
        </button>
        <button
          className={activeTab === "list" ? "tab active" : "tab"}
          onClick={() => {
            setActiveTab("list");
            loadBillList();
          }}
        >
          Bill List
        </button>
      </div>

      {error && (
        <Alert color="danger" className="mb-3">
          <strong>Error:</strong> {error}
          <Button
            color="link"
            className="float-right"
            onClick={loadInitialData}
            size="sm"
          >
            Retry
          </Button>
        </Alert>
      )}

      {activeTab === "form" && (
        <>
          {isLoading && (
            <div className="text-center py-4">
              <Spinner color="primary" />
              <p className="mt-2">Loading data...</p>
            </div>
          )}

          {!isLoading && (
            <div className="card">
              {/* Header Row */}
              <Row className="mb-3">
                <Col md={4}>
                  <div className="floating-field">
                    <select
                      value={form.clientId}
                      onChange={handleClientChange}
                      disabled={form.id !== 0}
                      required
                    >
                      <option value="0">SELECT</option>
                      {clients.map((client) => (
                        <option key={client.clientId} value={client.clientId}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                    <label>
                      Client <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={2}>
                  <Button
                    color="link"
                    onClick={() =>
                      window.open(
                        `/Quotation?clientId=${form.clientId}`,
                        "_blank",
                      )
                    }
                  >
                    Quotation
                  </Button>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={localStorage.getItem("username") || ""}
                      readOnly
                    />
                    <label>Created By</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select value={form.jobId} onChange={handleJobChange}>
                      <option value="0">SELECT</option>
                      {(isKit ? kitJobs : jobs).map((job) => (
                       <option key={job.jobid || Math.random()} value={job.jobid || ""}>
                          {showJobId
                            ? `${job.jobid ?? ""} - ${job.name ?? ""}`
                            : job.name}
                        </option>
                      ))}
                    </select>
                    <label>Select Job</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={showJobId}
                        onChange={handleShowJobIdChange}
                      />
                      Show Jobid
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={isKit}
                        onChange={handleKitChange}
                      />
                      Load Kit
                    </label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <div className="floating-field">
                    <select
                      value={form.billingClientId}
                      onChange={handleBillingClientChange}
                    >
                      <option value="0">SELECT</option>
                      {billingClients.map((client) => (
                        <option key={client.clientId} value={client.clientId}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                    <label>
                      Billing Client <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={2}>
                  <label>
                    <input
                      type="checkbox"
                      checked={showBranch}
                      onChange={async (e) => {
                        setShowBranch(e.target.checked);
                        if (form.clientId) {
                          const res = await billService.getBillingClients(
                            form.clientId,
                            e.target.checked,
                          );
                          setBillingClients(res.data || []);
                        }
                      }}
                    />
                    Branches
                  </label>
                </Col>

                <Col md={3}>
                  <div>
                    <Button
                      color="link"
                      onClick={() => setShowChallanModal(true)}
                    >
                      Challan
                    </Button>
                    <Button
                      color="link"
                      onClick={() =>
                        window.open(
                          `/UnbilledJobs?clientId=${form.clientId}`,
                          "_blank",
                        )
                      }
                    >
                      UnBilled Jobs
                    </Button>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select
                      value={form.consigneeId}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          consigneeId: e.target.value,
                        }))
                      }
                    >
                      <option value="0">SELECT</option>
                      {consignees.map((consignee, idx) => (
                        <option key={idx} value={consignee.address}>
                          {consignee.consignee}
                        </option>
                      ))}
                    </select>
                    <label>Consignee</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.mainRate}
                      readOnly
                      className="rate-label"
                    />
                    <label>Rate</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select
                      value={form.typeId}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, typeId: e.target.value }))
                      }
                    >
                      <option value="INVOICE">INVOICE</option>
                      <option value="OTHER">OTHER</option>
                    </select>
                    <label>
                      Type <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={clientDetails.tinNo || clientDetails.gstNo}
                      readOnly
                    />
                    <label>GST No</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input type="text" value={clientDetails.panNo} readOnly />
                    <label>Pan No</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <span className="rate-approved">{form.rateApproved}</span>
                  <label>
                    <input
                      type="checkbox"
                      checked={isCumulativeBill}
                      onChange={(e) => setIsCumulativeBill(e.target.checked)}
                    />
                    Cumulative Bill
                  </label>
                </Col>

                <Col md={4}>
                  <div>Despatch Qty: {form.despatchQty}</div>
                </Col>

                <Col md={4}>
                  <div>Ack Qty: {form.ackQty}</div>
                </Col>
              </Row>

              {/* Job Sheet Grid */}
              {jobSheetData.length > 0 && (
                <div className="table-container">
                  <Table className="vendor-table" responsive>
                    <thead>
                      <tr>
                        <th>Section</th>
                        <th>Pages</th>
                        <th>GSM</th>
                        <th>Paper</th>
                        <th>Colour</th>
                        <th>Remark</th>
                        <th>Qty</th>
                        <th>Billed Qty</th>
                        <th>Rate</th>
                        <th>Action</th>
                        {isCumulativeBill && <th>Select</th>}
                      </tr>
                    </thead>

                    <tbody>
                      {jobSheetData.map((item) => (
                        <tr key={item.id}>
                          <td>{item.sectionName}</td>
                          <td className="text-right">{item.pages}</td>
                          <td className="text-right">{item.gsm}</td>
                          <td>{item.paper}</td>
                          <td>{item.colour}</td>
                          <td>{item.remark}</td>
                          <td className="text-right">{item.qty}</td>
                          <td className="text-right">{item.billedQty}</td>
                          <td className="text-right">{item.rate}</td>

                          <td>
                            {item.isIndependent === "YES" && (
                              <Button
                                size="sm"
                                color="primary"
                                onClick={() => addToBill(item)}
                                disabled={isLoading}
                              >
                                Add To Bill
                              </Button>
                            )}
                          </td>

                          {isCumulativeBill && (
                            <td>
                              <input type="checkbox" />
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}

              {/* Additional Fields */}
              <Row className="mb-3">
                <Col md={4}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.jobName}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          jobName: e.target.value,
                        }))
                      }
                      required
                    />
                    <label>
                      Job Name <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={4}>
                  <div className="floating-field">
                    <input type="text" value={form.invoiceNo} readOnly />
                    <label>Invoice No.</label>
                  </div>
                </Col>

                <Col md={4}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.referenceNo}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          referenceNo: e.target.value,
                        }))
                      }
                    />
                    <label>
                      ReferenceNo <span className="required">*</span>
                    </label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.size}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, size: e.target.value }))
                      }
                    />
                    <label>Size</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.pages}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, pages: e.target.value }))
                      }
                    />
                    <label>Pages</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select
                      value={form.categoryId}
                      onChange={handleCategoryChange}
                    >
                      <option value="0">SELECT</option>
                      {jobCategories.map((cat, idx) => (
                        <option
                          key={`cat-${cat.category || cat}-${idx}`}
                          value={cat.category || cat}
                        >
                          {cat.category || cat}
                        </option>
                      ))}
                    </select>
                    <label>Category</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.paper}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, paper: e.target.value }))
                      }
                    />
                    <label>Paper</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.finish}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, finish: e.target.value }))
                      }
                    />
                    <label>Finish</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.printing}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          printing: e.target.value,
                        }))
                      }
                    />
                    <label>Printing</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, color: e.target.value }))
                      }
                    />
                    <label>Color</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.orderNo}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          orderNo: e.target.value,
                        }))
                      }
                    />
                    <label>Order No</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.quantity}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          quantity: e.target.value,
                        }))
                      }
                      required
                    />
                    <label>
                      Quantity <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.complimentaryQty}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          complimentaryQty: e.target.value,
                        }))
                      }
                    />
                    <label>Complementry Qty</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select
                      value={form.rateType}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rateType: e.target.value,
                        }))
                      }
                    >
                      <option value="0">SELECT</option>
                      <option value="1">Rate Per Copy</option>
                      <option value="2">Rate Per LOT</option>
                      <option value="3">Rate Per 1000 Copy</option>
                    </select>
                    <label>
                      Rate Type <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.rate}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, rate: e.target.value }))
                      }
                    />
                    <label>
                      Rate <span className="required">*</span>
                    </label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input type="text" value={form.amount} readOnly />
                    <label>
                      Amount <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select value={form.taxType} onChange={handleTaxTypeChange}>
                      <option value="0">SELECT</option>
                      {taxTypes.map((tax, idx) => (
                        <option
                          key={`tax-${tax.name || tax}-${idx}`}
                          value={tax.name || tax}
                        >
                          {tax.name || tax}
                        </option>
                      ))}
                    </select>
                    <label>
                      Tax Type <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.tax}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, tax: e.target.value }))
                      }
                      required
                    />
                    <label>
                      Tax <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, date: e.target.value }))
                      }
                    />
                    <label>Date</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="date"
                      value={form.orderDate}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          orderDate: e.target.value,
                        }))
                      }
                    />
                    <label>Order Date</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input type="file" onChange={handleFileChange} />
                    <label>Quotation File</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.creditDays}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          creditDays: e.target.value,
                        }))
                      }
                      required
                    />
                    <label>
                      Credit Days <span className="required">*</span>
                    </label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <select
                      value={form.marketingPersonId}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          marketingPersonId: e.target.value,
                        }))
                      }
                    >
                      <option value="0">SELECT</option>
                      {marketingPersons.map((person, idx) => (
                        <option
                          key={`person-${person.username || person}-${idx}`}
                          value={person.username || person}
                        >
                          {person.username || person}
                        </option>
                      ))}
                    </select>
                    <label>
                      Marketing Person <span className="required">*</span>
                    </label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <div className="floating-field-with-button">
                    <div className="floating-field">
                      <input type="text" value={form.advanceAmount} readOnly />
                      <label>Advance Amt</label>
                    </div>
                    <Button
                      size="sm"
                      color="link"
                      onClick={() => setShowAdvanceModal(true)}
                    >
                      ...
                    </Button>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input
                      type="text"
                      value={form.mergeWith}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          mergeWith: e.target.value,
                        }))
                      }
                    />
                    <label>Merge With JobId</label>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field-with-button">
                    <div className="floating-field">
                      <select
                        value={form.otherJobId}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            otherJobId: e.target.value,
                          }))
                        }
                      >
                        <option value="0">SELECT</option>
                        {otherJobs.map((job, idx) => (
                          <option
                            key={`other-${job.jobid || idx}`}
                            value={job.jobid}
                          >
                            {showJobId
                            ? `${job.jobid ?? ""} - ${job.name ?? ""}`
                            : job.name}
                          </option>
                        ))}
                      </select>
                      <label>Add Other Job</label>
                    </div>
                    <Button size="sm" color="primary" onClick={addOtherJob}>
                      Add
                    </Button>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="floating-field">
                    <input type="text" value={form.jobIds} readOnly />
                    <label>Job IDs</label>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <div className="floating-field-with-button">
                    <div className="floating-field">
                      <select
                        value={form.printMachine}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            printMachine: e.target.value,
                          }))
                        }
                      >
                        <option value="0">Select</option>
                        <option value="CANON C8000">CANON C8000</option>
                        <option value="Konica Minolta Accurio">
                          Konica Minolta Accurio
                        </option>
                      </select>
                      <label>Digital Print Machine</label>
                    </div>
                    <Button
                      size="sm"
                      color="link"
                      onClick={() => setShowDigitalModal(true)}
                    >
                      ...
                    </Button>
                  </div>
                </Col>
              </Row>

              {isExcisable && (
                <Row className="mb-3">
                  <Col md={4}>
                    <div className="floating-field">
                      <input
                        type="text"
                        value={form.exciseDuty}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            exciseDuty: e.target.value,
                          }))
                        }
                      />
                      <label>Excise Duty</label>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="floating-field">
                      <input
                        type="text"
                        value={form.educationCess}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            educationCess: e.target.value,
                          }))
                        }
                      />
                      <label>Education Cess</label>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="floating-field">
                      <input
                        type="text"
                        value={form.shEduCess}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            shEduCess: e.target.value,
                          }))
                        }
                      />
                      <label>SH Edu Cess</label>
                    </div>
                  </Col>
                </Row>
              )}

              {/* Remarks */}
              <Row className="mb-3">
                <Col md={6}>
                  <div className="floating-field">
                    <textarea
                      rows="3"
                      value={form.remarks}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          remarks: e.target.value,
                        }))
                      }
                    />
                    <label>Remarks</label>
                  </div>
                </Col>

                <Col md={6}>
                  <div className="floating-field">
                    <textarea rows="3" value={form.jobRemarks} readOnly />
                    <label>Job Remarks</label>
                  </div>
                </Col>
              </Row>

              {/* Checkboxes Row */}
              <Row className="mb-3">
                <Col>
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={showCompleted}
                        onChange={(e) => setShowCompleted(e.target.checked)}
                      />
                      Set as Completed
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={showInvoiceDate}
                        onChange={(e) => setShowInvoiceDate(e.target.checked)}
                      />
                      Show Invoice Date
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={showDespatchDate}
                        onChange={(e) => setShowDespatchDate(e.target.checked)}
                      />
                      Show Despatch Date
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={isYCMUInvoice}
                        onChange={(e) => setIsYCMUInvoice(e.target.checked)}
                      />
                      YCMU Invoice
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={isLTInvoice}
                        onChange={(e) => setIsLTInvoice(e.target.checked)}
                      />
                      LT Invoice
                    </label>
                  </div>
                </Col>
              </Row>

              {/* Bill Items Grid */}
              {billItems.length > 0 && (
                <div className="table-container">
                  <Table className="vendor-table" responsive>
                    <thead>
                      <tr>
                        <th>Job Name</th>
                        <th>Quantity</th>
                        <th>Rate</th>
                        <th>Total Amount</th>
                        <th>Delete</th>
                        <th>Print</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billItems.map((item) => (
                        <tr key={item.id}>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {item.jobname}
                          </td>
                          <td className="text-right">{item.qty}</td>
                          <td className="text-right">{item.rate}</td>
                          <td className="text-right">{item.gross_amt}</td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <Button
                              size="sm"
                              color="danger"
                              onClick={() => deleteBillItem(item.id)}
                            >
                              Delete
                            </Button>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <Button
                              size="sm"
                              color="info"
                              onClick={() =>
                                window.open(
                                  `/PrintQuotation?jobId=${item.jobid}`,
                                  "_blank",
                                )
                              }
                            >
                              Print Quotation
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}

              {/* Action Buttons */}
              <div className="btn-row">
                <Button
                  color="primary"
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? <Spinner size="sm" /> : "Save"}
                </Button>
                <Button color="secondary" onClick={clearForm}>
                  Clear
                </Button>
                <Button
                  color="primary"
                  onClick={() => handlePrint(form.id, isExcisable, isKit)}
                >
                  Print
                </Button>
                <Button color="primary" onClick={handleBulkPrint}>
                  Bulk Job Report
                </Button>
                <select
                  value={printType}
                  onChange={(e) => setPrintType(e.target.value)}
                  className="combo"
                  style={{ width: "100px" }}
                >
                  <option value="WORD">WORD</option>
                  <option value="PDF">PDF</option>
                </select>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === "list" && (
        <div className="card">
          <div className="search-row">
            <Row>
              <Col md={3}>
                <div className="floating-field">
                  <select
                    value={searchClient}
                    onChange={(e) => setSearchClient(e.target.value)}
                  >
                    <option value="">SELECT</option>
                    {clients.map((client, idx) => (
                      <option
                        key={`client-${client.clientId}-${idx}`}
                        value={client.clientId}
                      >
                        {client.name}
                      </option>
                    ))}
                  </select>
                  <label>Client</label>
                </div>
              </Col>
              <Col md={2}>
                <div className="floating-field">
                  <input
                    type="text"
                    value={searchInvoiceFrom}
                    onChange={(e) => setSearchInvoiceFrom(e.target.value)}
                  />
                  <label>Invoice From</label>
                </div>
              </Col>
              <Col md={2}>
                <div className="floating-field">
                  <input
                    type="text"
                    value={searchInvoiceTo}
                    onChange={(e) => setSearchInvoiceTo(e.target.value)}
                  />
                  <label>Invoice To</label>
                </div>
              </Col>
              <Col md={2}>
                <div className="floating-field">
                  <input
                    type="date"
                    value={searchDateFrom}
                    onChange={(e) => setSearchDateFrom(e.target.value)}
                  />
                  <label>Date From</label>
                </div>
              </Col>
              <Col md={2}>
                <div className="floating-field">
                  <input
                    type="date"
                    value={searchDateTo}
                    onChange={(e) => setSearchDateTo(e.target.value)}
                  />
                  <label>Date To</label>
                </div>
              </Col>
            </Row>
            <Row className="mt-2">
              <Col md={3}>
                <div className="floating-field">
                  <select
                    value={searchCategory}
                    onChange={(e) => setSearchCategory(e.target.value)}
                  >
                    <option value="">SELECT</option>
                    {categories.map((cat, idx) => (
                      <option key={`cat-${cat}-${idx}`} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <label>Category</label>
                </div>
              </Col>
              <Col md={3}>
                <label>
                  <input
                    type="checkbox"
                    checked={showPendingEInvoice}
                    onChange={(e) => setShowPendingEInvoice(e.target.checked)}
                  />
                  Show Pending eInvoice
                </label>
              </Col>
              <Col md={3}>
                <Button color="primary" onClick={handleSearch}>
                  Search
                </Button>
                <Button
                  color="secondary"
                  onClick={handleClearSearch}
                  className="ml-2"
                >
                  Clear
                </Button>
              </Col>
              <Col md={3} className="text-right">
                <label className="mr-2">Page Size:</label>
                <select
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  className="combo"
                  style={{ width: "70px" }}
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                  <option value="500">500</option>
                </select>
              </Col>
            </Row>
            <Row className="mt-2">
              <Col>
                <Button
                  color="success"
                  onClick={generateMultipleEInvoices}
                  disabled={selectedBills.length === 0}
                >
                  Generate eInvoice
                </Button>
                <Button
                  color="info"
                  onClick={downloadInvoices}
                  disabled={selectedBills.length === 0}
                  className="ml-2"
                >
                  Download Invoices
                </Button>
                <span className="ml-3">
                  Selected: {selectedBills.length} bills
                </span>
              </Col>
            </Row>
          </div>

          <div className="table-container">
            <Table className="vendor-table" responsive>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={toggleAllBills}
                      checked={
                        selectedBills.length === billList.length &&
                        billList.length > 0
                      }
                    />
                  </th>
                  <th>ID</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Invoice No</th>
                  <th>IsExcisable</th>
                  <th>Total Amount</th>
                  <th>IRN</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {billList.map((bill) => (
                  <tr key={bill.id}>
                    <td className="text-center">
                      <input
                        type="checkbox"
                        checked={selectedBills.includes(bill.id)}
                        onChange={() => toggleBillSelection(bill.id)}
                      />
                    </td>
                    <td className="text-right">{bill.id}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{bill.clientName}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{bill.date}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{bill.invoiceNo}</td>
                    <td className="text-center">
                      {bill.isExcisable === "1" ? "Yes" : "No"}
                    </td>
                    <td className="text-right">{bill.amount}</td>
                    <td style={{ maxWidth: "200px", overflow: "hidden" }}>
                      {bill.irn || "-"}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="action-buttons">
                        <Button
                          size="sm"
                          color="primary"
                          onClick={() => editBill(bill)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          color="danger"
                          onClick={() => deleteBill(bill.id)}
                        >
                          Delete
                        </Button>
                        <Button
                          size="sm"
                          color="info"
                          onClick={() =>
                            handlePrint(
                              bill.id,
                              bill.isExcisable === "1",
                              bill.isKit === "1",
                            )
                          }
                        >
                          Print
                        </Button>
                        <Button
                          size="sm"
                          color="warning"
                          onClick={() => {
                            setUploadBillId(bill.id);
                            setShowUploadModal(true);
                          }}
                        >
                          Upload
                        </Button>
                        {bill.filePath && (
                          <Button
                            size="sm"
                            color="secondary"
                            onClick={() => window.open(bill.filePath, "_blank")}
                          >
                            Download
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {billList.length === 0 && (
                  <tr>
                    <td colSpan="9" className="text-center">
                      No bills found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal
        isOpen={showChallanModal}
        toggle={() => setShowChallanModal(false)}
        size="lg"
        centered
      >
        <ModalHeader toggle={() => setShowChallanModal(false)}>
          Link Challans to Bill
        </ModalHeader>
        <ModalBody>
          <Row>
            <Col md={4}>
              <div className="floating-field">
                <select
                  value={form.pinCode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, pinCode: e.target.value }))
                  }
                >
                  <option value="">Select Pin Code</option>
                </select>
                <label>Pin Code</label>
              </div>
            </Col>
            <Col md={4}>
              <div className="floating-field">
                <select
                  value={form.state}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      state: e.target.value,
                      stateCode:
                        e.target.selectedOptions[0]?.getAttribute(
                          "data-code",
                        ) || "",
                    }))
                  }
                >
                  <option value="0">SELECT</option>
                  {states.map((state) => (
                    <option
                      key={state.stateCode}
                      value={state.name}
                      data-code={state.stateCode}
                    >
                      {state.name}
                    </option>
                  ))}
                </select>
                <label>State</label>
              </div>
            </Col>
            <Col md={4}>
              <div className="floating-field">
                <select
                  value={form.unitId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, unitId: e.target.value }))
                  }
                >
                  <option value="0">SELECT</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                    </option>
                  ))}
                </select>
                <label>Despatch From</label>
              </div>
            </Col>
          </Row>

          <Table className="vendor-table" responsive>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      setSelectedChallans(
                        e.target.checked
                          ? challanData.map((c) => c.challanid)
                          : [],
                      );
                    }}
                  />
                </th>
                <th>ChallanNo</th>
                <th>Qty</th>
                <th>Destination</th>
                <th>EwayBillNo</th>
                <th>EwayBill Amount</th>
              </tr>
            </thead>
            <tbody>
              {challanData.map((challan, idx) => (
                <tr key={idx}>
                  <td className="text-center">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedChallans([
                            ...selectedChallans,
                            challan.challanid,
                          ]);
                        } else {
                          setSelectedChallans(
                            selectedChallans.filter(
                              (id) => id !== challan.challanid,
                            ),
                          );
                        }
                      }}
                    />
                  </td>
                  <td className="text-center">{challan.challanid}</td>
                  <td className="text-right">{challan.qty}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {challan.destination}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{challan.ewayBillNo}</td>
                  <td className="text-right">{challan.ewayBill_Amount}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={linkChallansToBill}>
            Save
          </Button>
          <Button color="secondary" onClick={() => setShowChallanModal(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showAdvanceModal}
        toggle={() => setShowAdvanceModal(false)}
        size="lg"
        centered
      >
        <ModalHeader toggle={() => setShowAdvanceModal(false)}>
          Advance Payments
        </ModalHeader>
        <ModalBody>
          {advancePayments.length > 0 ? (
            <Table className="vendor-table" responsive>
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Remark</th>
                </tr>
              </thead>
              <tbody>
                {advancePayments.map((payment, idx) => (
                  <tr key={idx}>
                    <td className="text-center">
                      <input type="checkbox" id={`advance_${payment.id}`} />
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>{payment.date}</td>
                    <td className="text-right">{payment.amount}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{payment.remark}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p>No Advance payment found!</p>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={handleAdvanceSelect}>
            Submit
          </Button>
          <Button color="secondary" onClick={() => setShowAdvanceModal(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showDigitalModal}
        toggle={() => setShowDigitalModal(false)}
        size="lg"
        centered
      >
        <ModalHeader toggle={() => setShowDigitalModal(false)}>
          Digital Print Details
        </ModalHeader>
        <ModalBody>
          <Table className="vendor-table" responsive>
            <thead>
              <tr>
                <th>TaskId</th>
                <th>JobId</th>
                <th>JobName</th>
                <th>Specification</th>
                <th>Machine</th>
                <th>Total Prints</th>
                <th>Wastage</th>
                <th>AdditionalQty</th>
                <th>Minimum Amount</th>
                <th>BilledQty</th>
                <th>BalanceQty</th>
              </tr>
            </thead>
            <tbody>
              {digitalPrintData.map((item, idx) => (
                <tr key={idx}>
                  <td className="text-right">{item.id}</td>
                  <td className="text-right">{item.jobId}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{item.jobName}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{item.specs}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{item.machine}</td>
                  <td className="text-right">{item.total_Prints}</td>
                  <td className="text-right">{item.wastage}</td>
                  <td className="text-right">{item.additionalQty}</td>
                  <td className="text-right">{item.amount}</td>
                  <td className="text-right">{item.billedQty}</td>
                  <td className="text-right">{item.balanceQty}</td>
                </tr>
              ))}
            </tbody>
            {digitalPrintData.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan="8" className="text-right">
                    <strong>Total Minimum Amount:</strong>
                  </td>
                  <td className="text-right">
                    <strong>
                      {digitalPrintData.reduce(
                        (sum, item) => sum + (parseFloat(item.amount) || 0),
                        0,
                      )}
                    </strong>
                  </td>
                </tr>
              </tfoot>
            )}
          </Table>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowDigitalModal(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showUploadModal}
        toggle={() => setShowUploadModal(false)}
        centered
      >
        <ModalHeader toggle={() => setShowUploadModal(false)}>
          Upload Invoice
        </ModalHeader>
        <ModalBody>
          <div className="floating-field">
            <input
              type="file"
              onChange={(e) => setUploadFile(e.target.files[0])}
            />
            <label>Select Invoice File</label>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={uploadInvoice}>
            Upload
          </Button>
          <Button color="secondary" onClick={() => setShowUploadModal(false)}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showEInvoiceResultModal}
        toggle={() => setShowEInvoiceResultModal(false)}
        size="lg"
        centered
      >
        <ModalHeader toggle={() => setShowEInvoiceResultModal(false)}>
          eInvoice Generation Results
        </ModalHeader>
        <ModalBody>
          <Table className="vendor-table" responsive>
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {eInvoiceResults.map((result, idx) => (
                <tr key={idx}>
                  <td style={{ whiteSpace: "nowrap" }}>{result.invoiceNo}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{result.client}</td>
                  <td className="text-right">{result.amount}</td>
                  <td
                    style={{
                      color: result.status === "SUCCESS" ? "green" : "red",
                    }}
                  >
                    {result.status}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{result.description}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter>
          <Button
            color="secondary"
            onClick={() => setShowEInvoiceResultModal(false)}
          >
            Close
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showExcisableModal}
        toggle={() => setShowExcisableModal(false)}
        centered
      >
        <ModalHeader toggle={() => setShowExcisableModal(false)}>
          Excisable Job
        </ModalHeader>
        <ModalBody>
          <p>
            This Job is Excisable. Do You Want Excise Chargable Invoice
            Template?
          </p>
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={() => {
              setIsExcisable(true);
              setShowExcisableModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            color="secondary"
            onClick={() => {
              setIsExcisable(false);
              setShowExcisableModal(false);
            }}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={showShipModal}
        toggle={() => setShowShipModal(false)}
        centered
      >
        <ModalHeader toggle={() => setShowShipModal(false)}>
          eInvoice
        </ModalHeader>
        <ModalBody>
          <p>Do you want to create eInvoice for this Invoice?</p>
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={() => {
              setShowShipModal(false);
              handleSave();
            }}
          >
            Yes
          </Button>
          <Button
            color="secondary"
            onClick={() => {
              setShowShipModal(false);
            }}
          >
            No
          </Button>
          <Button color="secondary" onClick={() => setShowShipModal(false)}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}