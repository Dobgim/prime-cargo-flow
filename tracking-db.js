// tracking-db.js
// Supabase-powered database for tracking shipments
// Replaces the old localStorage-based system

// ============================================================
// All functions are now async and work with Supabase
// ============================================================

const DB_KEY = 'prime_cargo_flow_shipments'; // legacy key for migration

// --- Helper: Check if Supabase is available ---
function isSupabaseReady() {
  return typeof _supabase !== 'undefined' && _supabase !== null;
}

// --- Initialize: Create table if it doesn't exist (via RPC or first-run) ---
async function initDB() {
  if (!isSupabaseReady()) {
    console.warn('⚠️ Supabase not initialized. Falling back to localStorage.');
    initLocalDB();
    return;
  }

  // Try to select from shipments table to check if it exists
  const { data, error } = await _supabase
    .from('shipments')
    .select('id')
    .limit(1);

  if (error) {
    console.warn('⚠️ Supabase shipments table may not exist yet. Error:', error.message);
    console.log('ℹ️ Please run the database setup from the admin panel.');
    // Fall back to localStorage while table isn't ready
    initLocalDB();
    return;
  }

  console.log('✅ Supabase shipments table ready. Records:', data.length >= 0 ? 'ok' : 'empty');
  
  // Migrate any existing localStorage data to Supabase
  await migrateLocalToSupabase();
}

// Legacy localStorage init (fallback)
function initLocalDB() {
  if (!localStorage.getItem(DB_KEY)) {
    const defaultData = [
      {
        id: 'PC-2024-88421',
        service: 'Air Freight',
        origin: 'New York, USA',
        destination: 'London, UK',
        eta: 'March 22, 2025',
        weight: '25 kg / 1 Box',
        status: 'IN TRANSIT',
        shipper_name: '',
        shipper_phone: '',
        shipper_email: '',
        shipper_address: '',
        receiver_name: '',
        receiver_phone: '',
        receiver_email: '',
        receiver_address: '',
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
        shipper_name: '',
        shipper_phone: '',
        shipper_email: '',
        shipper_address: '',
        receiver_name: '',
        receiver_phone: '',
        receiver_email: '',
        receiver_address: '',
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

// --- Migrate localStorage data to Supabase ---
async function migrateLocalToSupabase() {
  const localData = localStorage.getItem(DB_KEY);
  if (!localData) return;

  try {
    const shipments = JSON.parse(localData);
    if (!shipments || shipments.length === 0) {
      localStorage.removeItem(DB_KEY);
      return;
    }

    let allMigrated = true;
    for (const s of shipments) {
      // Check if already exists in Supabase
      const { data: existing } = await _supabase
        .from('shipments')
        .select('id')
        .eq('id', s.id)
        .single();

      if (!existing) {
        // Insert into Supabase
        const record = mapToSupabaseRecord(s);
        const { error } = await _supabase.from('shipments').insert(record);
        if (error) {
          console.warn('Migration warning for', s.id, ':', error.message);
          allMigrated = false;
        } else {
          console.log('📦 Migrated shipment:', s.id);
        }
      }
    }

    // Only clear localStorage if everything migrated successfully
    if (allMigrated) {
      localStorage.removeItem(DB_KEY);
      console.log('✅ localStorage data migrated to Supabase successfully.');
    } else {
      console.warn('⚠️ Some shipments could not be migrated. Keeping localStorage as backup.');
    }
  } catch (err) {
    console.warn('Migration warning:', err.message);
  }
}

// --- Map JS object to Supabase row ---
function mapToSupabaseRecord(s) {
  return {
    id: s.id,
    service: s.service || '',
    origin: s.origin || '',
    destination: s.destination || '',
    eta: s.eta || '',
    weight: s.weight || '',
    status: s.status || 'PENDING',
    shipper_name: s.shipperName || s.shipper_name || '',
    shipper_phone: s.shipperPhone || s.shipper_phone || '',
    shipper_email: s.shipperEmail || s.shipper_email || '',
    shipper_address: s.shipperAddress || s.shipper_address || '',
    receiver_name: s.receiverName || s.receiver_name || '',
    receiver_phone: s.receiverPhone || s.receiver_phone || '',
    receiver_email: s.receiverEmail || s.receiver_email || '',
    receiver_address: s.receiverAddress || s.receiver_address || '',
    ship_date: s.shipDate || s.ship_date || '',
    delivery_time: s.deliveryTime || s.delivery_time || '',
    piece_type: s.pieceType || s.piece_type || '',
    description: s.description || '',
    events: s.events || []
  };
}

// --- Map Supabase row back to JS object (camelCase) ---
function mapFromSupabaseRecord(row) {
  return {
    id: row.id,
    service: row.service,
    origin: row.origin,
    destination: row.destination,
    eta: row.eta,
    weight: row.weight,
    status: row.status,
    shipperName: row.shipper_name,
    shipperPhone: row.shipper_phone,
    shipperEmail: row.shipper_email,
    shipperAddress: row.shipper_address,
    receiverName: row.receiver_name,
    receiverPhone: row.receiver_phone,
    receiverEmail: row.receiver_email,
    receiverAddress: row.receiver_address,
    shipDate: row.ship_date || '',
    deliveryTime: row.delivery_time || '',
    pieceType: row.piece_type || '',
    description: row.description || '',
    events: row.events || []
  };
}

// ============================================================
// PUBLIC API (async versions)
// ============================================================

// Get all shipments
async function getAllShipmentsAsync() {
  if (!isSupabaseReady()) {
    initLocalDB();
    return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  }

  const { data, error } = await _supabase
    .from('shipments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching shipments:', error.message);
    // Fallback to localStorage
    initLocalDB();
    return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  }

  return (data || []).map(mapFromSupabaseRecord);
}

// Get shipment by ID (async)
async function getShipmentAsync(id) {
  if (!isSupabaseReady()) {
    initLocalDB();
    const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    return shipments.find(s => s.id.toUpperCase() === id.toUpperCase()) || null;
  }

  const { data, error } = await _supabase
    .from('shipments')
    .select('*')
    .ilike('id', id)
    .single();

  if (error || !data) {
    // Try localStorage fallback
    initLocalDB();
    const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    return shipments.find(s => s.id.toUpperCase() === id.toUpperCase()) || null;
  }

  return mapFromSupabaseRecord(data);
}

// Save or update a shipment (async)
async function saveShipmentAsync(shipment) {
  if (!isSupabaseReady()) {
    // localStorage fallback
    initLocalDB();
    const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    const idx = shipments.findIndex(s => s.id.toUpperCase() === shipment.id.toUpperCase());
    if (idx >= 0) {
      shipments[idx] = shipment;
    } else {
      shipments.unshift(shipment);
    }
    localStorage.setItem(DB_KEY, JSON.stringify(shipments));
    return;
  }

  const record = mapToSupabaseRecord(shipment);
  console.log('💾 Saving shipment to Supabase:', shipment.id, record);

  // Try upsert (insert or update)
  const { data, error } = await _supabase
    .from('shipments')
    .upsert(record, { onConflict: 'id' })
    .select();

  if (error) {
    console.error('❌ Supabase upsert error for', shipment.id, ':', error);
    console.error('Error details:', JSON.stringify(error));
    throw error;
  }

  console.log('✅ Supabase save successful for:', shipment.id, 'Response:', data);

  // Update localStorage cache to match Supabase
  try {
    const cached = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    const idx = cached.findIndex(s => s.id.toUpperCase() === shipment.id.toUpperCase());
    if (idx >= 0) {
      cached[idx] = shipment;
    } else {
      cached.unshift(shipment);
    }
    localStorage.setItem(DB_KEY, JSON.stringify(cached));
  } catch(e) {
    // Non-critical — cache update failure doesn't matter
    console.warn('Could not update localStorage cache:', e.message);
  }
}

// Delete a shipment (async)
async function deleteShipmentAsync(id) {
  if (!isSupabaseReady()) {
    initLocalDB();
    const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    const filtered = shipments.filter(s => s.id.toUpperCase() !== id.toUpperCase());
    localStorage.setItem(DB_KEY, JSON.stringify(filtered));
    return;
  }

  const { error } = await _supabase
    .from('shipments')
    .delete()
    .ilike('id', id);

  if (error) {
    console.error('Error deleting shipment:', error.message);
    throw error;
  }
}


// ============================================================
// SYNCHRONOUS WRAPPERS (for backward compatibility)
// These use localStorage as immediate cache and sync in background
// ============================================================

function getAllShipments() {
  initLocalDB();
  return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
}

function getShipment(id) {
  initLocalDB();
  const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  return shipments.find(s => s.id.toUpperCase() === id.toUpperCase()) || null;
}

function saveShipment(shipment) {
  initLocalDB();
  const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  const idx = shipments.findIndex(s => s.id.toUpperCase() === shipment.id.toUpperCase());
  if (idx >= 0) {
    shipments[idx] = shipment;
  } else {
    shipments.unshift(shipment);
  }
  localStorage.setItem(DB_KEY, JSON.stringify(shipments));

  // Sync to Supabase in background
  if (isSupabaseReady()) {
    saveShipmentAsync(shipment).catch(err => console.warn('Background sync error:', err.message));
  }
}

function deleteShipment(id) {
  initLocalDB();
  const shipments = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  const filtered = shipments.filter(s => s.id.toUpperCase() !== id.toUpperCase());
  localStorage.setItem(DB_KEY, JSON.stringify(filtered));

  // Sync deletion to Supabase in background
  if (isSupabaseReady()) {
    deleteShipmentAsync(id).catch(err => console.warn('Background sync error:', err.message));
  }
}


// ============================================================
// ADMIN AUTH via Supabase
// ============================================================

// Admin credentials (stored in Supabase auth)
async function loginAdmin(email, password) {
  if (!isSupabaseReady()) {
    return { success: false, error: 'Authentication service unavailable. Please try again later.' };
  }

  const { data, error } = await _supabase.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    return { success: false, error: error.message };
  }

  sessionStorage.setItem('admin_authenticated', 'true');
  return { success: true, user: data.user };
}

async function logoutAdminAuth() {
  if (isSupabaseReady()) {
    await _supabase.auth.signOut();
  }
  sessionStorage.removeItem('admin_authenticated');
}

async function checkAdminSession() {
  if (!isSupabaseReady()) {
    return sessionStorage.getItem('admin_authenticated') === 'true';
  }

  const { data: { session } } = await _supabase.auth.getSession();
  if (session) {
    sessionStorage.setItem('admin_authenticated', 'true');
    return true;
  }
  return sessionStorage.getItem('admin_authenticated') === 'true';
}


// ============================================================
// Run init on load
// ============================================================
initLocalDB(); // Immediate localStorage init for sync functions

// Async init with Supabase (runs when ready)
if (typeof _supabase !== 'undefined') {
  initDB().then(() => {
    console.log('🚀 Database initialization complete.');
  }).catch(err => {
    console.warn('DB init warning:', err.message);
  });
}
