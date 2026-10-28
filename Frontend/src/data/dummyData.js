/**
 * dummyData.js
 * Seed data for the Campus Lost & Found application.
 *
 * Exports:
 *  - users        : 1 super_admin + 3 dept_head accounts
 *  - departments  : List of campus department names
 *  - items        : 6 realistic lost & found items
 */

// ---------------------------------------------------------------------------
// USERS
// Each dept_head is anchored to one department via the `department` field.
// The super_admin has no department assignment.
// ---------------------------------------------------------------------------

export const users = [
  // Tier 3 — Super Admin
  {
    id: 'USR-001',
    name: 'Dr. Arthur Vance',
    email: 'admin@campus.edu',
    password: 'admin123',          // dummy / dev-only
    role: 'super_admin',
    department: null,
    staffId: 'ADM-0001',
    phone: '+91-98401-00001',
    avatarInitials: 'AV',
    joinedDate: '2023-06-01',
    isActive: true,
  },

  // Tier 2 — Department Heads
  {
    id: 'USR-002',
    name: 'Sarah Jenkins',
    email: 'sarah.j@campus.edu',
    password: 'head123',
    role: 'dept_head',
    department: 'Library',
    staffId: 'LIB-4091',
    phone: '+91-98401-00002',
    avatarInitials: 'SJ',
    joinedDate: '2024-01-15',
    isActive: true,
  },
  {
    id: 'USR-003',
    name: 'Rajan Pillai',
    email: 'rajan.p@campus.edu',
    password: 'head123',
    role: 'dept_head',
    department: 'CSE',
    staffId: 'CSE-2207',
    phone: '+91-98401-00003',
    avatarInitials: 'RP',
    joinedDate: '2024-03-10',
    isActive: true,
  },
  {
    id: 'USR-004',
    name: 'Meera Nair',
    email: 'meera.n@campus.edu',
    password: 'head123',
    role: 'dept_head',
    department: 'Mechanical',
    staffId: 'ME-3345',
    phone: '+91-98401-00004',
    avatarInitials: 'MN',
    joinedDate: '2024-05-22',
    isActive: true,
  },
]

// ---------------------------------------------------------------------------
// DEPARTMENTS
// Flat list of campus department names used in dropdowns and filters.
// ---------------------------------------------------------------------------
export const departments = [
  'Library',
  'CSE',
  'Mechanical',
  'Electronics & Communication',
  'Civil Engineering',
  'Management Studies',
  'Science & Humanities',
  'Physical Education',
]

// ---------------------------------------------------------------------------
// ITEMS
// 6 realistic lost & found entries.
//  - imageUrl : Unsplash photos sized 600px wide, cropped to fit
//  - status   : 'active' | 'claimed'
//  - postedBy : references a dept_head id from the users array above
// ---------------------------------------------------------------------------
export const items = [
  {
    id: 'ITEM-101',
    title: 'Apple AirPods Pro (2nd Gen) — White Charging Case',
    description:
      'Found on a study desk on the 2nd floor. The case has a small silver carabiner clip and a minor scratch on the lid. Safely kept at the Library helpdesk counter. Owner may collect after identity verification.',
    imageUrl:
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600&auto=format&fit=crop',
    locationFound: 'Main Library — 2nd Floor Study Cubicles',
    dateFound: '2026-10-25',
    status: 'active',
    category: 'Electronics',
    type: 'found',
    postedBy: 'USR-002', // Sarah Jenkins — Library
  },
  {
    id: 'ITEM-102',
    title: 'Dell 65W USB-C Laptop Charger',
    description:
      'A Dell 65W USB-C laptop charger found plugged into a power strip in the CSE lab. Labelled "Akhil" in permanent marker near the connector end. Kept at CSE department office for collection.',
    imageUrl:
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop',
    locationFound: 'CSE Block — Lab 3 (Ground Floor)',
    dateFound: '2026-10-24',
    status: 'active',
    category: 'Electronics',
    type: 'found',
    postedBy: 'USR-003', // Rajan Pillai — CSE
  },
  {
    id: 'ITEM-103',
    title: 'Mitutoyo Vernier Caliper — Stainless Steel',
    description:
      'A Mitutoyo stainless steel vernier caliper found near the lathe machine after the 3rd-year batch practical session. Engraved with roll number "ME22B047". Stored at the Mechanical Dept office.',
    imageUrl:
      'https://images.unsplash.com/photo-1609191034680-cced8fd5d33f?w=600&auto=format&fit=crop',
    locationFound: 'Mechanical Workshop — Tool Room B',
    dateFound: '2026-10-23',
    status: 'active',
    category: 'Tools & Equipment',
    type: 'found',
    postedBy: 'USR-004', // Meera Nair — Mechanical
  },
  {
    id: 'ITEM-104',
    title: 'Navy Blue Wildcraft Backpack',
    description:
      'A large navy-blue Wildcraft backpack left behind after the Friday seminar. Contains an unmarked spiral notebook and a geometry set. No name or contact inside. Currently at Library lost-property shelf.',
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop',
    locationFound: 'Library Seminar Hall — Row 4',
    dateFound: '2026-10-22',
    status: 'claimed',
    category: 'Bags & Luggage',
    type: 'found',
    postedBy: 'USR-002', // Sarah Jenkins — Library
  },
  {
    id: 'ITEM-105',
    title: 'Student ID Card — Priya Sharma (CS21B031)',
    description:
      'Campus photo ID card for student Priya Sharma (Roll No. CS21B031, CSE 3rd Year). Found on a lab bench after practical hours. Submitted to the CSE department office for claim.',
    imageUrl:
      'https://images.unsplash.com/photo-1618477202872-89cec6f695e3?w=600&auto=format&fit=crop',
    locationFound: 'CSE Block — Programming Lab 1',
    dateFound: '2026-10-26',
    status: 'active',
    category: 'Cards & IDs',
    type: 'found',
    postedBy: 'USR-003', // Rajan Pillai — CSE
  },
  {
    id: 'ITEM-106',
    title: 'Ray-Ban Prescription Eyeglasses — Tortoise Shell Frame',
    description:
      'A pair of Ray-Ban prescription glasses in a black hard case found on a workbench. Left after the 2nd-year engineering drawing session. Lens appears to be around -2.5 dioptre. Kept at Mechanical Dept reception.',
    imageUrl:
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=600&auto=format&fit=crop',
    locationFound: 'Mechanical Block — Drawing Hall (Room 202)',
    dateFound: '2026-10-21',
    status: 'claimed',
    category: 'Personal Items',
    type: 'found',
    postedBy: 'USR-004', // Meera Nair — Mechanical
  },
]
