// Static billing settings shared by the on-screen bill preview and the PDF.

// Every bill covers this many months, starting from the chosen start month.
export const CYCLE_MONTHS = 3;

// Hostel fees (including 3 meals) for one full cycle, by room type.
// The room type is chosen on the Billing page for each run.
export const ROOM_TYPES = [
  { id: "two", label: "Two Sharing", hostelFee: 27000 },
  { id: "three", label: "Three Sharing", hostelFee: 25500 },
];

// Flat charges for one full cycle, the same for every room type.
export const TRANSPORT_FEE = 3000;
export const MAINTENANCE_FEE = 1500;

export function roomTypeById(id) {
  return ROOM_TYPES.find((t) => t.id === id) || null;
}

export function cycleTotalFor(roomType) {
  return roomType.hostelFee + TRANSPORT_FEE + MAINTENANCE_FEE;
}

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
