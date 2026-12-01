import mongoose from 'mongoose'

const itemSchema = new mongoose.Schema(
  {
    legacyId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Item title is required.'],
      trim: true,
      maxlength: [255, 'Title cannot exceed 255 characters.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Item found location is required.'],
      trim: true,
      maxlength: [255, 'Location cannot exceed 255 characters.'],
    },
    department: {
      type: String,
      required: [true, 'Department is required.'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters.'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'claimed'],
      default: 'active',
      lowercase: true,
    },
    category: {
      type: String,
      trim: true,
      maxlength: [100, 'Category cannot exceed 100 characters.'],
      default: 'General',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: null,
    },
    imageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ItemImage',
      default: null,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

itemSchema.index({ department: 1, status: 1 })
itemSchema.index({ date: -1, createdAt: -1 })
itemSchema.index({ postedBy: 1 })

const Item = mongoose.model('Item', itemSchema)

export default Item
