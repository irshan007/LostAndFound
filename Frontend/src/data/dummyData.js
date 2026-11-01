/**
 * dummyData.js
 * Standardized seed data for Campus Lost & Found application.
 *
 * Schemas:
 *  - users: id, username, name, email, password, role ('super_admin' | 'dept_head' | 'student'), department, staffId, phone, avatarInitials
 *  - items: id, title, description, location, status ('active' | 'claimed'), postedBy, department, date, category, imageUrl
 *  - departments: list of departments
 *  - categories: list of item categories
 */

export const users = [
  // Super Admin
  {
    id: 'USR-001',
    username: 'super',
    name: 'Dr. Arthur Vance',
    email: 'admin@campus.edu',
    password: '123',
    role: 'super_admin',
    department: 'Central Administration',
    staffId: 'ADM-0001',
    phone: '+91-98401-00001',
    avatarInitials: 'AV',
  },

  // Department Heads
  {
    id: 'USR-002',
    username: 'library_head',
    name: 'Sarah Jenkins',
    email: 'sarah.j@campus.edu',
    password: '123',
    role: 'dept_head',
    department: 'Library',
    staffId: 'LIB-4091',
    phone: '+91-98401-00002',
    avatarInitials: 'SJ',
  },
  {
    id: 'USR-003',
    username: 'cse_head',
    name: 'Rajan Pillai',
    email: 'rajan.p@campus.edu',
    password: '123',
    role: 'dept_head',
    department: 'CSE',
    staffId: 'CSE-2207',
    phone: '+91-98401-00003',
    avatarInitials: 'RP',
  },
  {
    id: 'USR-004',
    username: 'mech_head',
    name: 'Meera Nair',
    email: 'meera.n@campus.edu',
    password: '123',
    role: 'dept_head',
    department: 'Mechanical',
    staffId: 'ME-3345',
    phone: '+91-98401-00004',
    avatarInitials: 'MN',
  },

  // Student
  {
    id: 'USR-005',
    username: 'student',
    name: 'Alex Morgan',
    email: 'student@campus.edu',
    password: '123',
    role: 'student',
    department: 'CSE',
    staffId: 'STU-9921',
    phone: '+91-98401-00005',
    avatarInitials: 'AM',
  },
]

// Alias for backwards compatibility with any component expecting authUsers
export const authUsers = users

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

export const categories = [
  'All',
  'Electronics',
  'Cards & IDs',
  'Bags & Luggage',
  'Keys & Accessories',
  'Books & Notes',
  'Personal Items',
  'Tools & Equipment',
  'Clothing & Accessories',
  'Other',
]

export const items = [
  {
    id: 'ITEM-101',
    title: 'Apple AirPods Pro (2nd Gen) — White Charging Case',
    description:
      'Found on a study desk on the 2nd floor. The case has a small silver carabiner clip and a minor scratch on the lid. Safely kept at the Library helpdesk counter. Owner may collect after identity verification.',
    location: 'Main Library — 2nd Floor Study Cubicles',
    department: 'Library',
    date: '2026-10-25',
    status: 'active',
    category: 'Electronics',
    postedBy: 'USR-002',
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop',
    // Fallback fields for compatibility
    foundAt: 'Main Library — 2nd Floor Study Cubicles',
    currentPickupBlock: 'Main Library Helpdesk',
    dateFound: '2026-10-25',
  },
  {
    id: 'ITEM-102',
    title: 'Dell 65W USB-C Laptop Charger',
    description:
      'A Dell 65W USB-C laptop charger found plugged into a power strip in the CSE lab. Labelled "Akhil" in permanent marker near the connector end. Kept at CSE department office for collection.',
    location: 'CSE Block — Lab 3 (Ground Floor)',
    department: 'CSE',
    date: '2026-10-24',
    status: 'active',
    category: 'Electronics',
    postedBy: 'USR-003',
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop',
    foundAt: 'CSE Block — Lab 3 (Ground Floor)',
    currentPickupBlock: 'CSE Department Office',
    dateFound: '2026-10-24',
  },
  {
    id: 'ITEM-103',
    title: 'Mitutoyo Vernier Caliper — Stainless Steel',
    description:
      'A Mitutoyo stainless steel vernier caliper found near the lathe machine after the 3rd-year batch practical session. Engraved with roll number "ME22B047". Stored at the Mechanical Dept office.',
    location: 'Mechanical Workshop — Tool Room B',
    department: 'Mechanical',
    date: '2026-10-23',
    status: 'active',
    category: 'Tools & Equipment',
    postedBy: 'USR-004',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop',
    foundAt: 'Mechanical Workshop — Tool Room B',
    currentPickupBlock: 'Mechanical Department Office',
    dateFound: '2026-10-23',
  },
  {
    id: 'ITEM-104',
    title: 'Navy Blue Wildcraft Backpack',
    description:
      'A large navy-blue Wildcraft backpack left behind after the Friday seminar. Contains an unmarked spiral notebook and a geometry set. No name or contact inside. Currently at Library lost-property shelf.',
    location: 'Library Seminar Hall — Row 4',
    department: 'Library',
    date: '2026-10-22',
    status: 'claimed',
    category: 'Bags & Luggage',
    postedBy: 'USR-002',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop',
    foundAt: 'Library Seminar Hall — Row 4',
    currentPickupBlock: 'Library Lost-Property Shelf',
    dateFound: '2026-10-22',
  },
  {
    id: 'ITEM-105',
    title: 'Student ID Card — Priya Sharma (CS21B031)',
    description:
      'Campus photo ID card for student Priya Sharma (Roll No. CS21B031, CSE 3rd Year). Found on a lab bench after practical hours. Submitted to the CSE department office for claim.',
    location: 'CSE Block — Programming Lab 1',
    department: 'CSE',
    date: '2026-10-26',
    status: 'active',
    category: 'Cards & IDs',
    postedBy: 'USR-003',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop',
    foundAt: 'CSE Block — Programming Lab 1',
    currentPickupBlock: 'CSE Department Office',
    dateFound: '2026-10-26',
  },
  {
    id: 'ITEM-106',
    title: 'Ray-Ban Prescription Eyeglasses — Tortoise Shell Frame',
    description:
      'A pair of Ray-Ban prescription glasses in a black hard case found on a workbench. Left after the 2nd-year engineering drawing session. Lens appears to be around -2.5 dioptre. Kept at Mechanical Dept reception.',
    location: 'Mechanical Block — Drawing Hall (Room 202)',
    department: 'Mechanical',
    date: '2026-10-21',
    status: 'claimed',
    category: 'Personal Items',
    postedBy: 'USR-004',
    imageUrl: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&auto=format&fit=crop',
    foundAt: 'Mechanical Block — Drawing Hall (Room 202)',
    currentPickupBlock: 'Mechanical Department Reception',
    dateFound: '2026-10-21',
  },
]
