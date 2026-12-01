// Static billing settings shared by the on-screen bill preview and the PDF.

// Every bill covers this many months, starting from the chosen start month.
export const CYCLE_MONTHS = 3;

// Flat per-month charges added on top of each student's room fee
// (rates taken from the hostel's current Bill of Supply format).
export const TRANSPORT_PER_MONTH = 1000;
export const MAINTENANCE_PER_MONTH = 500;

// Default "Service Receiver" address lines printed under the student's name.
export const DEFAULT_RECEIVER = {
  institution: "Amity, Main Campus",
  city: "Ranchi, Jharkhand",
};

export const COMPANY = {
  name: "URBAN NEST",
  addressLines: ["Road No 5, Krishna Path,", "Sail City, Ranchi, Jharkhand", "Ranchi-834007", "Jharkhand"],
  bank: [
    ["Bank Name", "BANK OF BARODA"],
    ["Account No", "59490200000401"],
    ["Name", "URBAN NEST"],
    ["IFSC Code", "BARB0ARGORA"],
    ["Branch", "ARGORA, RANCHI"],
    ["Account Type", "CURRENT ACCOUNT"],
  ],
  signatory: "JK Sinha",
  signatoryTitle: "Proprietor",
  email: "urbandesignfirm@gmail.com",
  phone: "+916201442002",
};
