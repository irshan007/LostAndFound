import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    legacyId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    username: {
      type: String,
      required: [true, 'Username is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [50, 'Username cannot exceed 50 characters.'],
    },
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, 'Email cannot exceed 100 characters.'],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ['super_admin', 'dept_head', 'student'],
      default: 'student',
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters.'],
      default: 'General',
    },
    staffId: {
      type: String,
      trim: true,
      maxlength: [50, 'Staff ID cannot exceed 50 characters.'],
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [50, 'Phone cannot exceed 50 characters.'],
      default: null,
    },
    avatarInitials: {
      type: String,
      trim: true,
      maxlength: [10, 'Avatar initials cannot exceed 10 characters.'],
      default: 'U',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        delete ret.password
        return ret
      },
    },
  }
)

const User = mongoose.model('User', userSchema)

export default User
