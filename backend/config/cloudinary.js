const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a file buffer or disk path to Cloudinary, or falls back to local uploads folder
 */
const uploadFile = async (file, folder = 'careerconnect') => {
  if (isCloudinaryConfigured() && file.path) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `careerconnect/${folder}`,
        resource_type: 'auto',
      });
      // remove local temp file
      try {
        fs.unlinkSync(file.path);
      } catch (e) {}
      return {
        url: result.secure_url,
        public_id: result.public_id,
        isCloudinary: true,
      };
    } catch (err) {
      console.warn('Cloudinary upload failed, falling back to local file storage:', err.message);
    }
  }

  // Fallback: file is already in uploads/
  const relativePath = `/uploads/${path.basename(file.path || file.filename)}`;
  return {
    url: relativePath,
    public_id: path.basename(file.path || file.filename),
    isCloudinary: false,
  };
};

module.exports = { cloudinary, uploadFile, isCloudinaryConfigured };
