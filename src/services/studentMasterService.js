import studentMasterData from "../data/studentMasterData.json";

// Run calculation formula on data load to derive calculated ledger columns
const calculateRow = (row) => {
  const updatedRow = { ...row };
  const prevPending = parseFloat(updatedRow.previousPending) || 0;
  const tuition = parseFloat(updatedRow.tuitionFees) || 0;
  const other = parseFloat(updatedRow.otherFees) || 0;
  const bus = parseFloat(updatedRow.busFee) || 0;
  const scholarship = parseFloat(updatedRow.scholarshipAmount) || 0;
  const paid = parseFloat(updatedRow.paidAmount) || 0;
  const fine = parseFloat(updatedRow.fineAmount) || 0;
  const activity = parseFloat(updatedRow.activityAmt) || 0;

  // Quota Group ID Calculation
  if (updatedRow.quota) {
    const quotaLower = updatedRow.quota.toLowerCase().trim();
    if (quotaLower === "government" || quotaLower === "govt") {
      updatedRow.quotaGroupId = 1;
    } else if (quotaLower === "management" || quotaLower === "mgmt") {
      updatedRow.quotaGroupId = 2;
    }
  }

  // Live Excel formulas
  updatedRow.total = tuition + other + bus + activity + prevPending - scholarship;
  updatedRow.balanceAmount = updatedRow.total - paid;
  updatedRow.toBePaid = updatedRow.balanceAmount + fine;
  updatedRow.pendingTuition = Math.max(0, tuition - paid);
  updatedRow.pendingOther = Math.max(0, other - paid);
  updatedRow.pendingBus = Math.max(0, bus - paid);
  
  return updatedRow;
};

export const studentMasterService = {
  /**
   * Fetch all student master spreadsheet records.
   * Returns a Promise resolving to the array of 20 students with computed columns pre-populated.
   */
  getStudentMasterRecords: () => {
    return new Promise((resolve) => {
      // Simulate 400ms network delay
      setTimeout(() => {
        const computedData = studentMasterData.map(calculateRow);
        resolve(computedData);
      }, 400);
    });
  }
};
