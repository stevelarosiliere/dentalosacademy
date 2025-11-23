import { Request, Response } from "express";
import multer from "multer";
import fetch from "node-fetch";
import { createAyrshareHeaders } from "../utils/ayrshare";

// Configure multer for memory storage with maximum file size limit for Ayrshare
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit - Production compatible
    fieldSize: 100 * 1024 * 1024 // Also increase field size limit to 100MB
  },
  fileFilter: (req, file, cb) => {
    // Accept all file types
    // Log file information
    console.log('Incoming file:', {
      filename: file.originalname,
      mimetype: file.mimetype,
      size: 'Size will be calculated during upload'
    });
    cb(null, true);
  }
});

const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY;

// Helper function to upload large media to Ayrshare
async function uploadLargeMedia(buffer: Buffer, mimetype: string, originalFilename: string): Promise<string> {
  try {
    console.log('Starting large media upload process:', {
      fileSize: buffer.length,
      fileSizeInMB: Math.round(buffer.length / (1024 * 1024) * 100) / 100,
      mimetype,
      filename: originalFilename,
      maxSizeInMB: 100
    });

    // Step 1: Get upload URL from Ayrshare
    const contentType = mimetype.split('/')[1]; // Extract format from mimetype
    const response = await fetch(
      `https://api.ayrshare.com/api/media/uploadUrl?fileName=${encodeURIComponent(originalFilename)}&contentType=${contentType}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${AYRSHARE_API_KEY}`
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to get upload URL:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(`Failed to get upload URL: ${response.statusText}`);
    }

    const { uploadUrl, accessUrl, contentType: returnedContentType } = await response.json();

    console.log('Received upload URL from Ayrshare:', {
      uploadUrl: uploadUrl.substring(0, 50) + '...',
      accessUrl,
      contentType: returnedContentType
    });

    // Step 2: Upload file to the provided URL
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': returnedContentType
      },
      body: buffer
    });

    if (!uploadResponse.ok) {
      console.error('Upload failed:', {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText
      });
      throw new Error(`Failed to upload media: ${uploadResponse.statusText}`);
    }

    console.log('Successfully uploaded media to Ayrshare', {
      accessUrl,
      status: uploadResponse.status
    });

    return accessUrl;
  } catch (error) {
    console.error('Error in uploadLargeMedia:', error);
    throw error;
  }
}

// Handle media uploads with file size limit handling
export async function uploadMedia(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    upload.single('media')(req, res, async (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          console.error('File size limit exceeded:', {
            error: err,
            maxSizeInMB: 100
          });
          return res.status(413).json({
            error: "File too large",
            details: "Maximum file size is 100MB",
            maxSizeInMB: 100
          });
        }

        console.error('Multer error:', err);
        return res.status(400).json({
          error: "Failed to upload media",
          details: err.message
        });
      }

      try {
        const file = req.file;
        if (!file) {
          return res.status(400).json({ error: "No file provided" });
        }

        console.log('Processing upload request:', {
          filename: file.originalname,
          size: file.size,
          sizeInMB: Math.round(file.size / (1024 * 1024) * 100) / 100,
          mimetype: file.mimetype,
          maxSizeInMB: 100
        });

        const mediaUrl = await uploadLargeMedia(
          file.buffer,
          file.mimetype,
          file.originalname
        );

        console.log('Successfully got media URL:', mediaUrl);

        return res.json({
          mediaUrls: [mediaUrl],
          success: true
        });

      } catch (uploadError: any) {
        console.error('Upload failed:', uploadError);
        return res.status(500).json({
          error: "Failed to upload media",
          details: uploadError.message
        });
      }
    });
  } catch (error: any) {
    console.error('Request handling error:', error);
    return res.status(500).json({
      error: "Upload request failed",
      details: error.message
    });
  }
}

// Create post endpoint
export async function createPost(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { post, platforms, mediaUrls, scheduleDate } = req.body;

    if (!post || typeof post !== 'string' || post.trim() === '') {
      return res.status(400).json({
        error: "Failed to create post",
        details: "Post content is required"
      });
    }

    // Validate media requirements for specific platforms
    const mediaRequiredPlatforms = ['tiktok', 'youtube', 'instagram'];
    const hasMediaRequiredPlatform = platforms.some(p => mediaRequiredPlatforms.includes(p.toLowerCase()));
    
    if (hasMediaRequiredPlatform && (!mediaUrls || mediaUrls.length === 0)) {
      return res.status(400).json({
        error: "Media Required",
        details: "TikTok, YouTube, and Instagram posts require media files. Please upload a video or image before posting."
      });
    }

    const isTwitter = platforms.includes('twitter');
    const isTwitterThread = isTwitter && post.includes('\n\n');

    // Always set longVideo for Twitter posts
    const twitterOptions = isTwitter
      ? {
          ...(isTwitterThread && { thread: true, threadNumber: true }),
          longVideo: true
        }
      : undefined;

    // Build request body for Ayrshare API
    const postData = {
      post: post.trim(),
      platforms,
      ...(mediaUrls && mediaUrls.length > 0 && { mediaUrls }),
      ...(scheduleDate && { scheduleDate }),
      ...(twitterOptions && { twitterOptions })
    };

    console.log('Sending to Ayrshare API:', JSON.stringify(postData, null, 2));

    // Make request to Ayrshare API with Bearer token authentication
    const response = await fetch("https://app.ayrshare.com/api/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
      },
      body: JSON.stringify(postData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to create post: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Ayrshare API Response:', JSON.stringify(data, null, 2));
    res.json(data);
  } catch (error: any) {
    console.error('Error creating post:', error);
    res.status(500).json({
      error: "Failed to create post",
      details: error.message
    });
  }
}