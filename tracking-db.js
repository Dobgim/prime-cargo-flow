// tracking-db.js
// A simple localStorage database for tracking shipments

const DB_KEY = 'prime_cargo_flow_shipments';

// Initialize with some dummy data if empty
function initDB() {
  if (!localStorage.getItem(DB_KEY)) {
    const defaultData = [
      {
        id: 'PC-2024-88421',
        service: 'Air Freight',
        origin: 'New York, USA',
        destination: 'London, UK',
        eta: 'Mach 22, 2025',
        weight: '25 kg / 1 Box',
        status: 'IN TRANSIT',
        events: [
          { time: 'Today, 08:30 AM', title: 'In Transit to Next Facility', loc: 'En route to London, UK Hub' },
          { time: 'Yesterday, 22:15 PM', title: 'Customs Cleared', loc: 'Origin Customs - New York, USA' },
          { time: 'Yesterday, 14:00 PM', title: 'Processed at Hub', loc: 'JFK Logistics Center - New York, USA' },
          { time: '2 days ago, 11:20 AM', title: 'Shipment Received', loc: 'Prime Cargo Flow Drop-off - Brooklyn, NY' }
        ]
      },
      {
        id: 'PC-2025-11223',
        service: 'Sea Freight',
        origin: 'Shanghai, China',
        destination: 'Los Angeles, USA',
        eta: 'April 10, 2025',
        weight: '450 kg / 1 Pallet',
        status: 'DELIVERED',
        events: [
          { time: 'Today, 10:45 AM', title: 'Successfully Delivered', loc: 'Signed by: Warehouse Manager - LA, USA' },
          { time: 'Today, 07:15 AM', title: 'Out for Delivery', loc: 'With driver - LA, USA' },
          { time: '2 days ago, 14:30 PM', title: 'Customs Cleared', loc: 'Port of Los Angeles - USA' }
        ]
      }
    ];
    localStorage.setItem(DB_KEY, JSON.stringify(defaultData));
  }
}

// Get all shipments
function getAllShipments() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEY));
}

// Get shipment by ID
function getShipment(id) {
  const shipments = getAllShipments();
  return shipments.find(s => s.id.toUpperCase() === id.toUpperCase());
}

// Save or Update a shipment
function saveShipment(shipment) {
  const shipments = getAllShipments();
  const existingIndex = shipments.findIndex(s => s.id.toUpperCase() === shipment.id.toUpperCase());
  
  if (existingIndex >= 0) {
    shipments[existingIndex] = shipment;
  } else {
    shipments.unshift(shipment); // Add to top
  }
  
  localStorage.setItem(DB_KEY, JSON.stringify(shipments));
}

// Delete a shipment
function deleteShipment(id) {
  const shipments = getAllShipments();
  const filtered = shipments.filter(s => s.id.toUpperCase() !== id.toUpperCase());
  localStorage.setItem(DB_KEY, JSON.stringify(filtered));
}

// Run init on load
initDB();
