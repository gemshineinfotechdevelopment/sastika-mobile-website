import { Settings } from '../models/Settings.js';
import { User } from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { readData, writeData } from '../dataHelper.js';
import bcrypt from 'bcryptjs';

const DEFAULT_SETTINGS = {
  business: 'Sastikaa Mobiles',
  gstin: '33BQTPJ5275L1Z6',
  email: 'sastikaamobiles.svk@gmail.com',
  phone: '+91 98765 43210',
  address: 'Sri Renga Complex, Near Kennedy Medicals, Sithurajapuram, Sivakasi - 626189',
  currency: 'INR (₹)',
  gstOn: true,
  lowStockAlerts: true,
  autoInvoice: true,
  smsUpdates: true,
  codOn: true,
  codFee: 50,
  upiOn: true,
  freeShipAbove: '0',
  // Store Personnel Directory
  managerName: 'S. Ramanathan',
  managerPhone: '+91 95434 34344',
  salesRepName: 'M. Karthi',
  salesRepPhone: '+91 98401 23456',
  // Admin Login Credentials
  adminUsername: 'admin@sastikaamobiles.com',
  adminPassword: 'admin123',
  heroBanners: [],
};

let memorySettings = { ...DEFAULT_SETTINGS };

/**
 * GET /api/settings
 * Fetch global store settings (including codFee, personnel, admin credentials)
 */
export const getSettings = async (req, res) => {
  try {
    if (getDbStatus()) {
      let doc = await Settings.findOne({ key: 'global_settings' });
      if (!doc) {
        doc = await Settings.create({ key: 'global_settings', ...DEFAULT_SETTINGS });
      }
      return res.json({ success: true, data: doc });
    }
    return res.json({ success: true, data: memorySettings });
  } catch (err) {
    console.error('[GET_SETTINGS_ERROR]', err);
    return res.json({ success: true, data: memorySettings });
  }
};

/**
 * PUT /api/settings
 * Update global store settings from Admin Settings page
 */
export const updateSettings = async (req, res) => {
  try {
    const patch = req.body;
    if (patch.codFee !== undefined) {
      patch.codFee = Math.max(0, Number(patch.codFee) || 0);
    }
    if (Array.isArray(patch.heroBanners)) {
      patch.heroBanners = patch.heroBanners
        .map((s) => (typeof s === 'string' ? s.trim() : ''))
        .filter(Boolean);
    }

    if (getDbStatus()) {
      const updated = await Settings.findOneAndUpdate(
        { key: 'global_settings' },
        { $set: patch },
        { new: true, upsert: true }
      );

      // If admin credentials updated, synchronize Admin User in database as well
      if (patch.adminUsername || patch.adminPassword) {
        const adminEmail = (patch.adminUsername || 'admin@sastikamobiles.com').trim().toLowerCase();
        let adminUser = await User.findOne({ role: 'admin' });
        const updateFields = { email: adminEmail };
        if (patch.adminPassword) {
          updateFields.password = await bcrypt.hash(patch.adminPassword, 10);
        }
        if (adminUser) {
          await User.findByIdAndUpdate(adminUser._id, { $set: updateFields });
        } else {
          await User.create({
            name: 'Sastikaa Admin',
            email: adminEmail,
            password: updateFields.password || (await bcrypt.hash('admin123', 10)),
            role: 'admin',
            phone: '+91 98401 23456',
          });
        }

        try {
          const list = readData('users.json') || [];
          const idx = list.findIndex((u) => u.role === 'admin' || u.id === 'u_admin');
          const passHash = patch.adminPassword ? bcrypt.hashSync(patch.adminPassword, 8) : undefined;
          if (idx !== -1) {
            list[idx].email = adminEmail;
            if (passHash) list[idx].passwordHash = passHash;
          } else {
            list.unshift({
              id: 'u_admin',
              name: 'Sastika Admin',
              email: adminEmail,
              passwordHash: passHash || bcrypt.hashSync('admin123', 8),
              role: 'admin',
              phone: '+91 98401 23456',
            });
          }
          writeData('users.json', list);
        } catch (e) {
          console.error('Failed syncing users.json:', e);
        }
      }

      return res.json({ success: true, data: updated, message: 'Settings saved successfully' });
    }

    memorySettings = { ...memorySettings, ...patch };
    return res.json({ success: true, data: memorySettings, message: 'Settings saved successfully' });
  } catch (err) {
    console.error('[UPDATE_SETTINGS_ERROR]', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
