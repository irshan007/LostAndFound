import mongoose from 'mongoose'

const itemImageSchema = new mongoose.Schema(
  {
    sha256: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    data: {
      type: Buffer,
      required: true,
    },
    contentType: {
      type: String,
      required: true,
      default: 'image/webp',
    },
    size: {
      type: Number,
      required: true,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

const ItemImage = mongoose.model('ItemImage', itemImageSchema)

export default ItemImage
