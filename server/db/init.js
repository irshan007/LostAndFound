import bcrypt from 'bcryptjs'
import pool from '../config/db.js'

export const initDb = async () => {
  const client = await pool.connect()
  try {
    console.log('🔄 Checking and initializing PostgreSQL tables...')

    await client.query('BEGIN')

    // 1. Departments Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS departments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `)

    // 2. Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(30) NOT NULL CHECK (role IN ('super_admin', 'dept_head', 'student')),
        department VARCHAR(100),
        staff_id VARCHAR(50),
        phone VARCHAR(50),
        avatar_initials VARCHAR(10),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `)

    // 3. Items Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        date DATE DEFAULT CURRENT_DATE,
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'claimed')),
        category VARCHAR(100) DEFAULT 'General',
        image_url TEXT,
        posted_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `)

    // 4. Seed Departments if empty
    const deptCheck = await client.query('SELECT COUNT(*) FROM departments')
    if (parseInt(deptCheck.rows[0].count, 10) === 0) {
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
        await client.query('INSERT INTO departments (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [dept])
      }
    }

    // 5. Seed Users if empty
    const userCheck = await client.query('SELECT COUNT(*) FROM users')
    if (parseInt(userCheck.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial demo users with bcrypt passwords...')
      const defaultPasswordHash = await bcrypt.hash('123', 10)

      const seedUsers = [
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
        await client.query(
          `INSERT INTO users (id, username, name, email, password, role, department, staff_id, phone, avatar_initials)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [u.id, u.username, u.name, u.email, u.password, u.role, u.department, u.staff_id, u.phone, u.avatar_initials]
        )
      }
    }

    // 6. Seed Items if empty
    const itemCheck = await client.query('SELECT COUNT(*) FROM items')
    if (parseInt(itemCheck.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial lost and found listings...')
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
        await client.query(
          `INSERT INTO items (id, title, description, location, department, date, status, category, image_url, posted_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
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

    await client.query('COMMIT')
    console.log('✅ PostgreSQL database tables and seed data ready.')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('❌ Error initializing database:', error)
    throw error
  } finally {
    client.release()
  }
}

// Allow direct execution via: node db/init.js
if (process.argv[1]?.endsWith('init.js')) {
  initDb()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export default initDb
