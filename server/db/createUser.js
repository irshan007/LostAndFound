import bcrypt from 'bcryptjs'
import readline from 'node:readline'
import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import User from '../models/User.js'

const parseArgs = (argv) => {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (!token.startsWith('--')) continue
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next && !next.startsWith('--')) {
      args[key] = next
      i += 1
    } else {
      args[key] = 'true'
    }
  }
  return args
}

const promptHidden = (question) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    rl.stdoutMuted = true
    rl._writeToOutput = function writeMuted(str) {
      if (rl.stdoutMuted) {
        rl.output.write('*')
      } else {
        rl.output.write(str)
      }
    }
    rl.question(question, (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
  })

const main = async () => {
  const args = parseArgs(process.argv.slice(2))
  const username = (args.username || '').trim().toLowerCase()
  const name = (args.name || '').trim()
  const email = (args.email || '').trim().toLowerCase()
  const role = (args.role || '').trim().toLowerCase()
  const department = (args.department || '').trim()
  const staffId = args['staff-id'] ? args['staff-id'].trim() : null
  const phone = args.phone ? args.phone.trim() : null

  if (!username || !name || !email || !role || !department) {
    console.error(
      'Usage: node db/createUser.js --username <username> --name "<Full Name>" --email <email> --role <student|dept_head> --department "<Department>" [--staff-id <id>] [--phone <phone>] [--password-env <ENV_VAR>]'
    )
    process.exit(1)
  }

  if (!['student', 'dept_head'].includes(role)) {
    console.error("Invalid --role. Must be 'student' or 'dept_head'.")
    process.exit(1)
  }

  let password = ''
  if (args['password-env']) {
    password = process.env[args['password-env']] || ''
  } else {
    password = await promptHidden('Enter password (min 8 characters): ')
  }

  if (!password || password.length < 8) {
    console.error('Password must be at least 8 characters long.')
    process.exit(1)
  }

  await connectMongoDB()
  try {
    const existing = await User.findOne({ $or: [{ username }, { email }] }).select('_id')
    if (existing) {
      console.error('A user with this username or email already exists.')
      process.exit(1)
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const initials =
      name
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'U'

    const user = await User.create({
      username,
      name,
      email,
      password: passwordHash,
      role,
      department,
      staffId,
      phone,
      avatarInitials: initials,
    })

    console.log(
      `✅ Created ${user.role} account: id=${user._id.toString()}, username=${user.username}, department=${user.department}`
    )
  } finally {
    await disconnectMongoDB()
  }
}

main().catch((err) => {
  console.error('❌ Failed to create user:', err.message)
  process.exit(1)
})
