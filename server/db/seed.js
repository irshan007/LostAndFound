import bcrypt from 'bcryptjs'
import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import Department from '../models/Department.js'
import User from '../models/User.js'
import Item from '../models/Item.js'

/**
 * Idempotent MongoDB seed script.
 * Inserts missing sample departments, users, and items without overwriting existing records.
 */
export const seedDb = async () => {
  try {
    await connectMongoDB()

    console.log('🌱 Seeding initial campus departments...')
    const seedDepts = [
      'Library',
      'CSE',
      'Mechanical',
      'Electronics & Communication',
      'Civil Engineering',
      'Management Studies',
      'Science & Humanities',
      'Physical Education',
    ]

    for (const name of seedDepts) {
      await Department.updateOne(
        { name },
        { $setOnInsert: { name } },
        { upsert: true }
      )
    }

    console.log('🌱 Seeding initial demo users with bcrypt passwords...')
    const defaultPasswordHash = await bcrypt.hash('123', 10)

    const seedUsers = [
      {
        legacyId: 'USR-001',
        username: 'super',
        name: 'Dr. Arthur Vance',
        email: 'admin@campus.edu',
        password: defaultPasswordHash,
        role: 'super_admin',
        department: 'Central Administration',
        staffId: 'ADM-0001',
        phone: '+91-98401-00001',
        avatarInitials: 'AV',
      },
      {
        legacyId: 'USR-002',
        username: 'library_head',
        name: 'Sarah Jenkins',
        email: 'sarah.j@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'Library',
        staffId: 'LIB-4091',
        phone: '+91-98401-00002',
        avatarInitials: 'SJ',
      },
      {
        legacyId: 'USR-003',
        username: 'cse_head',
        name: 'Rajan Pillai',
        email: 'rajan.p@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'CSE',
        staffId: 'CSE-2207',
        phone: '+91-98401-00003',
        avatarInitials: 'RP',
      },
      {
        legacyId: 'USR-004',
        username: 'mech_head',
        name: 'Meera Nair',
        email: 'meera.n@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'Mechanical',
        staffId: 'ME-3345',
        phone: '+91-98401-00004',
        avatarInitials: 'MN',
      },
      {
        legacyId: 'USR-005',
        username: 'student',
        name: 'Alex Morgan',
        email: 'student@campus.edu',
        password: defaultPasswordHash,
        role: 'student',
        department: 'CSE',
        staffId: 'STU-9921',
        phone: '+91-98401-00005',
        avatarInitials: 'AM',
      },
    ]

    const legacyUserMap = new Map()
    for (const u of seedUsers) {
      const doc = await User.findOneAndUpdate(
        { $or: [{ legacyId: u.legacyId }, { username: u.username }] },
        { $setOnInsert: u },
        { upsert: true, new: true }
      )
      legacyUserMap.set(u.legacyId, doc._id)
    }

    console.log('🌱 Seeding initial lost and found listings...')
    const seedItems = [
      {
        legacyId: 'ITEM-101',
        title: 'Apple AirPods Pro (2nd Gen) — White Charging Case',
        description:
          'Found on a study desk on the 2nd floor. The case has a small silver carabiner clip and a minor scratch on the lid. Safely kept at the Library helpdesk counter.',
        location: 'Main Library — 2nd Floor Study Cubicles',
        department: 'Library',
        date: new Date('2026-10-25'),
        status: 'active',
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-002') || null,
      },
      {
        legacyId: 'ITEM-102',
        title: 'Dell 65W USB-C Laptop Charger',
        description:
          'A Dell 65W USB-C laptop charger found plugged into a power strip in the CSE lab. Labelled "Akhil" in permanent marker near the connector end.',
        location: 'CSE Block — Lab 3 (Ground Floor)',
        department: 'CSE',
        date: new Date('2026-10-24'),
        status: 'active',
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-003') || null,
      },
      {
        legacyId: 'ITEM-103',
        title: 'Mitutoyo Vernier Caliper — Stainless Steel',
        description:
          'A Mitutoyo stainless steel vernier caliper found near the lathe machine after the 3rd-year batch practical session. Engraved with roll number "ME22B047".',
        location: 'Mechanical Workshop — Tool Room B',
        department: 'Mechanical',
        date: new Date('2026-10-23'),
        status: 'active',
        category: 'Tools & Equipment',
        imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-004') || null,
      },
      {
        legacyId: 'ITEM-104',
        title: 'Navy Blue Wildcraft Backpack',
        description:
          'A large navy-blue Wildcraft backpack left behind after the Friday seminar. Contains an unmarked spiral notebook and a geometry set.',
        location: 'Library Seminar Hall — Row 4',
        department: 'Library',
        date: new Date('2026-10-22'),
        status: 'claimed',
        category: 'Bags & Luggage',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-002') || null,
      },
      {
        legacyId: 'ITEM-105',
        title: 'Student ID Card — Priya Sharma (CS21B031)',
        description:
          'Campus photo ID card for student Priya Sharma (Roll No. CS21B031, CSE 3rd Year). Found on a lab bench after practical hours.',
        location: 'CSE Block — Programming Lab 1',
        department: 'CSE',
        date: new Date('2026-10-26'),
        status: 'active',
        category: 'Cards & IDs',
        imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-003') || null,
      },
      {
        legacyId: 'ITEM-106',
        title: 'Ray-Ban Prescription Eyeglasses — Tortoise Shell Frame',
        description:
          'A pair of Ray-Ban prescription glasses in a black hard case found on a workbench. Left after the 2nd-year engineering drawing session.',
        location: 'Mechanical Block — Drawing Hall (Room 202)',
        department: 'Mechanical',
        date: new Date('2026-10-21'),
        status: 'claimed',
        category: 'Personal Items',
        imageUrl: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&auto=format&fit=crop',
        postedBy: legacyUserMap.get('USR-004') || null,
      },
    ]

    for (const item of seedItems) {
      await Item.updateOne(
        { legacyId: item.legacyId },
        { $setOnInsert: item },
        { upsert: true }
      )
    }

    console.log('✅ Sample seed data loaded successfully into MongoDB.')
  } catch (err) {
    console.error('❌ Error seeding MongoDB data:', err)
    throw err
  } finally {
    await disconnectMongoDB()
  }
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedDb()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export default seedDb
