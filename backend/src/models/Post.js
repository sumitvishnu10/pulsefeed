import mongoose from 'mongoose'

const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
    timestamps: { createdAt: true, updatedAt: false },
  }
)

const commentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
)

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      enum: ['Spam', 'Abuse', 'Inappropriate', 'Other'],
    },
  },
  {
    _id: false,
    timestamps: { createdAt: true, updatedAt: false },
  }
)

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [1000, 'Post text cannot exceed 1000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    likes: {
      type: [likeSchema],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
    sharesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    boostedUntil: {
      type: Date,
      default: null,
      index: true,
    },
    reports: {
      type: [reportSchema],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
)

postSchema.index({ createdAt: -1, _id: -1 })
postSchema.index({ userId: 1, createdAt: -1, _id: -1 })
postSchema.index({ 'likes.userId': 1, createdAt: -1, _id: -1 })
postSchema.index({ boostedUntil: -1, createdAt: -1, _id: -1 })
postSchema.index({ userId: 1, boostedUntil: -1 })

const Post = mongoose.model('Post', postSchema)

export default Post
