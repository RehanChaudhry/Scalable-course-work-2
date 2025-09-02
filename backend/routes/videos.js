const express = require('express');
const multer = require('multer');
const { body, validationResult, query } = require('express-validator');
const Video = require('../models/Video');
const { auth, requireRole } = require('../middleware/auth');
const azureStorage = require('../services/azureStorage');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  },
});

// Upload video (creators only)
router.post(
  '/upload',
  auth,
  requireRole(['creator']),
  upload.single('video'),
  [
    body('title')
      .isLength({ min: 1, max: 100 })
      .trim()
      .withMessage('Title is required and must be less than 100 characters'),
    body('publisher')
      .isLength({ min: 1 })
      .trim()
      .withMessage('Publisher is required'),
    body('producer')
      .isLength({ min: 1 })
      .trim()
      .withMessage('Producer is required'),
    body('genre')
      .isIn([
        'Action',
        'Comedy',
        'Drama',
        'Horror',
        'Romance',
        'Sci-Fi',
        'Documentary',
        'Music',
        'Sports',
        'Other',
      ])
      .withMessage('Invalid genre'),
    body('ageRating')
      .isIn(['G', 'PG', 'PG-13', 'R', '18+'])
      .withMessage('Invalid age rating'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.file) {
        return res.status(400).json({ message: 'Video file is required' });
      }

      const {
        title,
        description,
        publisher,
        producer,
        genre,
        ageRating,
        tags,
      } = req.body;

      // Upload video to Azure Blob Storage
      console.log('Starting video upload for user:', req.user._id);
      console.log('File details:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      });

      const fileName = azureStorage.generateFileName(
        req.file.originalname,
        req.user._id
      );
      console.log('Generated filename:', fileName);

      const uploadResult = await azureStorage.uploadFile(req.file, fileName);
      console.log('Upload successful, URL:', uploadResult.url);

      // Create video record in database
      const video = new Video({
        title,
        description: description || '',
        publisher,
        producer,
        genre,
        ageRating,
        videoUrl: uploadResult.url,
        creator: req.user._id,
        tags: tags ? tags.split(',').map((tag) => tag.trim()) : [],
      });

      await video.save();
      await video.populate('creator', 'username');

      res.status(201).json({
        message: 'Video uploaded successfully',
        video,
      });
    } catch (error) {
      console.error('Video upload error:', error);
      res.status(500).json({ message: 'Server error during upload' });
    }
  }
);

// Get all videos with pagination and search
router.get(
  '/',
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('search')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Search term too long'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = req.query.search;

      let query = {};
      if (search) {
        query = {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } },
            { genre: { $regex: search, $options: 'i' } },
          ],
        };
      }

      const videos = await Video.find(query)
        .populate('creator', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Video.countDocuments(query);

      res.json({
        videos,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalVideos: total,
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      console.error('Get videos error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get single video by ID
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('creator', 'username')
      .populate('comments.user', 'username');

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Increment view count
    video.views += 1;
    await video.save();

    res.json({ video });
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Like/Unlike video
router.post('/:id/like', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const userId = req.user._id;
    const hasLiked = video.likes.includes(userId);
    const hasDisliked = video.dislikes.includes(userId);

    if (hasLiked) {
      // Remove like
      video.likes = video.likes.filter((id) => !id.equals(userId));
    } else {
      // Add like and remove dislike if exists
      video.likes.push(userId);
      if (hasDisliked) {
        video.dislikes = video.dislikes.filter((id) => !id.equals(userId));
      }
    }

    await video.save();
    res.json({
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      userLiked: !hasLiked,
      userDisliked: false,
    });
  } catch (error) {
    console.error('Like video error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dislike/Undislike video
router.post('/:id/dislike', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const userId = req.user._id;
    const hasLiked = video.likes.includes(userId);
    const hasDisliked = video.dislikes.includes(userId);

    if (hasDisliked) {
      // Remove dislike
      video.dislikes = video.dislikes.filter((id) => !id.equals(userId));
    } else {
      // Add dislike and remove like if exists
      video.dislikes.push(userId);
      if (hasLiked) {
        video.likes = video.likes.filter((id) => !id.equals(userId));
      }
    }

    await video.save();
    res.json({
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      userLiked: false,
      userDisliked: !hasDisliked,
    });
  } catch (error) {
    console.error('Dislike video error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment
router.post(
  '/:id/comment',
  auth,
  [
    body('text')
      .isLength({ min: 1, max: 500 })
      .trim()
      .withMessage('Comment must be between 1 and 500 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const video = await Video.findById(req.params.id);
      if (!video) {
        return res.status(404).json({ message: 'Video not found' });
      }

      const comment = {
        user: req.user._id,
        text: req.body.text,
      };

      video.comments.push(comment);
      await video.save();
      await video.populate('comments.user', 'username');

      const newComment = video.comments[video.comments.length - 1];
      res.status(201).json({ comment: newComment });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
