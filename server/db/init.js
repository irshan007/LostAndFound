import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import pool, { query } from '../config/db.js'

/**
 * Ensures the target MySQL database exists before attempting table migrations.
 */
const ensureDatabaseExists = async () => {
  const host = process.env.DB_HOST || 'localhost'
  const port = parseInt(process.env.DB_PORT || '3306', 10)
  const user = process.env.DB_USER || 'root'
  const password = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'root'
  const dbName = process.env.DB_NAME || 'lostandfound'

  try {
    const rootConn = await mysql.createConnection({ host, port, user, password })
    await rootConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    )
    await rootConn.end()
  } catch (err) {
    console.warn('⚠️ Could not run CREATE DATABASE check (database may already exist):', err.message)
  }
}

export const initDb = async () => {
  await ensureDatabaseExists()

  console.log('🔄 Checking and initializing MySQL tables...')

  // 1. Departments Table
  await query(`
    CREATE TABLE IF NOT EXISTS departments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  // 2. Users Table with Three Distinct Roles (super_admin, dept_head, student)
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(30) NOT NULL,
      department VARCHAR(100),
      staff_id VARCHAR(50),
      phone VARCHAR(50),
      avatar_initials VARCHAR(10),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  // 3. Items Table
  await query(`
    CREATE TABLE IF NOT EXISTS items (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      location VARCHAR(255) NOT NULL,
      department VARCHAR(100) NOT NULL,
      date DATE,
      status VARCHAR(20) DEFAULT 'active',
      category VARCHAR(100) DEFAULT 'General',
      image_url TEXT,
      posted_by VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  // 4. Seed Departments if empty
  const deptCheck = await query('SELECT COUNT(*) AS count FROM departments')
  const deptCount = parseInt(deptCheck.rows[0]?.count || 0, 10)
  if (deptCount === 0) {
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
    for (const dept of seedDepts) {
      await query('INSERT IGNORE INTO departments (name) VALUES (?)', [dept])
    }
  }

  // 5. Seed Three Distinct Roles if empty
  const userCheck = await query('SELECT COUNT(*) AS count FROM users')
  const userCount = parseInt(userCheck.rows[0]?.count || 0, 10)
  if (userCount === 0) {
    console.log('🌱 Seeding verified users across all 3 roles with bcrypt passwords...')
    const defaultPasswordHash = await bcrypt.hash('123', 10)

    const seedUsers = [
      // Role 1: Super Admin (System oversight and account provisioning)
      {
        id: 'USR-001',
        username: 'super',
        name: 'Dr. Arthur Vance',
        email: 'admin@campus.edu',
        password: defaultPasswordHash,
        role: 'super_admin',
        department: 'Central Administration',
        staff_id: 'ADM-0001',
        phone: '+91-98401-00001',
        avatar_initials: 'AV',
      },
      // Role 2: Department Head / Admin (Department item management & status toggling)
      {
        id: 'USR-002',
        username: 'library_head',
        name: 'Sarah Jenkins',
        email: 'sarah.j@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'Library',
        staff_id: 'LIB-4091',
        phone: '+91-98401-00002',
        avatar_initials: 'SJ',
      },
      {
        id: 'USR-003',
        username: 'cse_head',
        name: 'Rajan Pillai',
        email: 'rajan.p@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'CSE',
        staff_id: 'CSE-2207',
        phone: '+91-98401-00003',
        avatar_initials: 'RP',
      },
      {
        id: 'USR-004',
        username: 'mech_head',
        name: 'Meera Nair',
        email: 'meera.n@campus.edu',
        password: defaultPasswordHash,
        role: 'dept_head',
        department: 'Mechanical',
        staff_id: 'ME-3345',
        phone: '+91-98401-00004',
        avatar_initials: 'MN',
      },
      // Role 3: Student (View-only recovery feed access)
      {
        id: 'USR-005',
        username: 'student',
        name: 'Alex Morgan',
        email: 'student@campus.edu',
        password: defaultPasswordHash,
        role: 'student',
        department: 'CSE',
        staff_id: 'STU-9921',
        phone: '+91-98401-00005',
        avatar_initials: 'AM',
      },
    ]

    for (const u of seedUsers) {
      await query(
        `INSERT IGNORE INTO users (id, username, name, email, password, role, department, staff_id, phone, avatar_initials)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.id, u.username, u.name, u.email, u.password, u.role, u.department, u.staff_id, u.phone, u.avatar_initials]
      )
    }
  }

  // 6. Seed Items if empty
  const itemCheck = await query('SELECT COUNT(*) AS count FROM items')
  const itemCount = parseInt(itemCheck.rows[0]?.count || 0, 10)
  if (itemCount === 0) {
    console.log('🌱 Seeding verified campus lost and found items...')
    const seedItems = [
      {
        id: 'ITEM-101',
        title: 'Apple AirPods Pro (2nd Gen) — White Charging Case',
        description:
          'Found on a study desk on the 2nd floor. The case has a small silver carabiner clip and a minor scratch on the lid. Safely kept at the Library helpdesk counter.',
        location: 'Main Library — 2nd Floor Study Cubicles',
        department: 'Library',
        date: '2026-10-25',
        status: 'active',
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop',
        posted_by: 'USR-002',
      },
      {
        id: 'ITEM-102',
        title: 'Dell 65W USB-C Laptop Charger',
        description:
          'A Dell 65W USB-C laptop charger found plugged into a power strip in the CSE lab. Labelled "Akhil" in permanent marker near the connector end.',
        location: 'CSE Block — Lab 3 (Ground Floor)',
        department: 'CSE',
        date: '2026-10-24',
        status: 'active',
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop',
        posted_by: 'USR-003',
      },
      {
        id: 'ITEM-103',
        title: 'Mitutoyo Vernier Caliper — Stainless Steel',
        description:
          'A Mitutoyo stainless steel vernier caliper found near the lathe machine after the 3rd-year batch practical session. Engraved with roll number "ME22B047".',
        location: 'Mechanical Workshop — Tool Room B',
        department: 'Mechanical',
        date: '2026-10-23',
        status: 'active',
        category: 'Tools & Equipment',
        image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop',
        posted_by: 'USR-004',
      },
      {
        id: 'ITEM-104',
        title: 'Navy Blue Wildcraft Backpack',
        description:
          'A large navy-blue Wildcraft backpack left behind after the Friday seminar. Contains an unmarked spiral notebook and a geometry set.',
        location: 'Library Seminar Hall — Row 4',
        department: 'Library',
        date: '2026-10-22',
        status: 'claimed',
        category: 'Bags & Luggage',
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop',
        posted_by: 'USR-002',
      },
      {
        id: 'ITEM-105',
        title: 'Student ID Card — Priya Sharma (CS21B031)',
        description:
          'Campus photo ID card for student Priya Sharma (Roll No. CS21B031, CSE 3rd Year). Found on a lab bench after practical hours.',
        location: 'CSE Block — Programming Lab 1',
        department: 'CSE',
        date: '2026-10-26',
        status: 'active',
        category: 'Cards & IDs',
        image_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop',
        posted_by: 'USR-003',
      },
      {
        id: 'ITEM-106',
        title: 'Ray-Ban Prescription Eyeglasses — Tortoise Shell Frame',
        description:
          'A pair of Ray-Ban prescription glasses in a black hard case found on a workbench. Left after the 2nd-year engineering drawing session.',
        location: 'Mechanical Block — Drawing Hall (Room 202)',
        department: 'Mechanical',
        date: '2026-10-21',
        status: 'claimed',
        category: 'Personal Items',
        image_url: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&auto=format&fit=crop',
        posted_by: 'USR-004',
      },
    ]

    for (const item of seedItems) {
      await query(
        `INSERT IGNORE INTO items (id, title, description, location, department, date, status, category, image_url, posted_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.description,
          item.location,
          item.department,
          item.date,
          item.status,
          item.category,
          item.image_url,
          item.posted_by,
        ]
      )
    }
  }

  console.log('✅ MySQL database tables and seed data ready for all 3 roles.')
}

// Allow direct execution via: node db/init.js
if (process.argv[1]?.endsWith('init.js')) {
  initDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Error initializing database:', err)
      process.exit(1)
    })
}

export default initDb
