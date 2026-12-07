import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import User from '../models/User.js'
import Item from '../models/Item.js'
import ItemImage from '../models/ItemImage.js'

const DEMO_USERNAMES = ['super', 'library_head', 'cse_head', 'mech_head', 'student']
const DEMO_EMAILS = [
  'admin@campus.edu',
  'sarah.j@campus.edu',
  'rajan.p@campus.edu',
  'meera.n@campus.edu',
  'student@campus.edu',
]
const DEMO_ITEM_TITLES = [
  'Apple AirPods Pro (2nd Gen) — White Charging Case',
  'Dell 65W USB-C Laptop Charger',
  'Mitutoyo Vernier Caliper — Stainless Steel',
  'Navy Blue Wildcraft Backpack',
  'Student ID Card — Priya Sharma (CS21B031)',
  'Ray-Ban Prescription Eyeglasses — Tortoise Shell Frame',
]

export const cleanupDemoData = async ({ confirm = false } = {}) => {
  await connectMongoDB()

  try {
    const demoUserFilter = {
      $or: [
        { legacyId: { $regex: /^USR-00[1-5]$/i } },
        { username: { $in: DEMO_USERNAMES } },
        { email: { $in: DEMO_EMAILS } },
        { role: 'super_admin' },
      ],
    }

    const demoUsers = await User.find(demoUserFilter).select('_id username email role department')
    const demoUserIds = demoUsers.map((u) => u._id)

    const demoItemFilter = {
      $or: [
        { legacyId: { $regex: /^ITEM-10[1-6]$/i } },
        { title: { $in: DEMO_ITEM_TITLES } },
      ],
    }

    const demoItems = await Item.find(demoItemFilter).select('_id title department imageId')

    const totalUsers = await User.countDocuments()
    const totalItems = await Item.countDocuments()
    const totalImages = await ItemImage.countDocuments()

    const referencedImageIds = new Set(
      (
        await Item.find({
          _id: { $nin: demoItems.map((i) => i._id) },
          imageId: { $ne: null },
        }).select('imageId')
      ).map((i) => i.imageId.toString())
    )

    const allImages = await ItemImage.find().select('_id')
    const orphanedImages = allImages.filter((img) => !referencedImageIds.has(img._id.toString()))

    console.log('\n=== Demo & Legacy Data Cleanup Audit ===')
    console.log(`Mode: ${confirm ? 'EXECUTE (--confirm)' : 'DRY-RUN (no records will be modified)'}`)
    console.log(`\nIdentified demo/unused-role users (${demoUsers.length} of ${totalUsers} total):`)
    demoUsers.forEach((u) => {
      console.log(`  - ${u._id} | username=${u.username} | role=${u.role} | dept=${u.department}`)
    })

    console.log(`\nIdentified demo items (${demoItems.length} of ${totalItems} total):`)
    demoItems.forEach((item) => {
      console.log(`  - ${item._id} | title="${item.title}" | dept=${item.department}`)
    })

    console.log(`\nOrphaned images after cleanup: ${orphanedImages.length} of ${totalImages} total`)
    console.log(
      `Genuine records preserved: ${totalUsers - demoUsers.length} users, ${totalItems - demoItems.length} items, ${totalImages - orphanedImages.length} images`
    )

    if (!confirm) {
      console.log('\nDry-run complete. Re-run with `--confirm` to delete only the identified demo records.')
      return {
        dryRun: true,
        demoUsersCount: demoUsers.length,
        demoItemsCount: demoItems.length,
        orphanedImagesCount: orphanedImages.length,
      }
    }

    const demoItemIds = demoItems.map((i) => i._id)
    if (demoItemIds.length > 0) {
      await Item.deleteMany({ _id: { $in: demoItemIds } })
    }
    if (demoUserIds.length > 0) {
      await Item.updateMany({ postedBy: { $in: demoUserIds } }, { $set: { postedBy: null } })
      await User.deleteMany({ _id: { $in: demoUserIds } })
    }
    if (orphanedImages.length > 0) {
      await ItemImage.deleteMany({ _id: { $in: orphanedImages.map((img) => img._id) } })
    }

    console.log('\n✅ Cleanup completed. Genuine users, items, and images were preserved.')
    return {
      dryRun: false,
      deletedUsers: demoUserIds.length,
      deletedItems: demoItemIds.length,
      deletedImages: orphanedImages.length,
    }
  } finally {
    await disconnectMongoDB()
  }
}

if (process.argv[1]?.endsWith('cleanupDemoData.js')) {
  const confirm = process.argv.includes('--confirm')
  cleanupDemoData({ confirm })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Cleanup failed:', err.message)
      process.exit(1)
    })
}

export default cleanupDemoData
