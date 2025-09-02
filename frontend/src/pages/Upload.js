import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';

const Upload = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    publisher: '',
    producer: '',
    genre: 'Other',
    ageRating: 'PG',
    tags: '',
  });
  const [videoFile, setVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const navigate = useNavigate();

  const genres = [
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
  ];

  const ageRatings = ['G', 'PG', 'PG-13', 'R', '18+'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        // 100MB limit
        setError('File size must be less than 100MB');
        return;
      }
      if (!file.type.startsWith('video/')) {
        setError('Please select a valid video file');
        return;
      }
      setVideoFile(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);

    const uploadData = new FormData();
    uploadData.append('video', videoFile);
    Object.keys(formData).forEach((key) => {
      uploadData.append(key, formData[key]);
    });

    try {
      const response = await api.post('/api/videos/upload', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
        },
      });

      navigate(`/video/${response.data.video._id}`);
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <h2 style={titleStyle}>Upload Video</h2>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Video File *</label>
            <input
              type='file'
              accept='video/*'
              onChange={handleFileChange}
              required
              style={fileInputStyle}
            />
            {videoFile && (
              <div style={fileInfoStyle}>
                Selected: {videoFile.name} (
                {(videoFile.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Title *</label>
            <input
              type='text'
              name='title'
              value={formData.title}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder='Enter video title'
              maxLength='100'
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Description</label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleChange}
              style={textareaStyle}
              placeholder='Enter video description'
              rows='4'
              maxLength='1000'
            />
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Publisher *</label>
              <input
                type='text'
                name='publisher'
                value={formData.publisher}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder='Publisher name'
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Producer *</label>
              <input
                type='text'
                name='producer'
                value={formData.producer}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder='Producer name'
              />
            </div>
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Genre *</label>
              <select
                name='genre'
                value={formData.genre}
                onChange={handleChange}
                style={selectStyle}
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Age Rating *</label>
              <select
                name='ageRating'
                value={formData.ageRating}
                onChange={handleChange}
                style={selectStyle}
              >
                {ageRatings.map((rating) => (
                  <option key={rating} value={rating}>
                    {rating}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Tags (comma-separated)</label>
            <input
              type='text'
              name='tags'
              value={formData.tags}
              onChange={handleChange}
              style={inputStyle}
              placeholder='e.g., music, dance, entertainment'
            />
          </div>

          {uploading && (
            <div style={progressContainerStyle}>
              <div style={progressBarStyle}>
                <div
                  style={{
                    ...progressFillStyle,
                    width: `${uploadProgress}%`,
                  }}
                />
              </div>
              <div style={progressTextStyle}>Uploading: {uploadProgress}%</div>
            </div>
          )}

          <button type='submit' disabled={uploading} style={buttonStyle}>
            {uploading ? 'Uploading...' : 'Upload Video'}
          </button>
        </form>
      </div>
    </div>
  );
};

// Styles
const containerStyle = {
  display: 'flex',
  justifyContent: 'center',
  padding: '2rem 1rem',
};

const formContainerStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  width: '100%',
  maxWidth: '600px',
};

const titleStyle = {
  textAlign: 'center',
  marginBottom: '1.5rem',
  color: '#2c3e50',
};

const errorStyle = {
  backgroundColor: '#fee',
  color: '#c33',
  padding: '0.75rem',
  borderRadius: '4px',
  marginBottom: '1rem',
  textAlign: 'center',
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
};

const rowStyle = {
  display: 'flex',
  gap: '1rem',
  flexWrap: 'wrap',
};

const labelStyle = {
  marginBottom: '0.5rem',
  fontWeight: 'bold',
  color: '#555',
};

const inputStyle = {
  padding: '0.75rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '1rem',
};

const textareaStyle = {
  padding: '0.75rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '1rem',
  resize: 'vertical',
};

const selectStyle = {
  padding: '0.75rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '1rem',
  backgroundColor: 'white',
};

const fileInputStyle = {
  padding: '0.5rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '1rem',
};

const fileInfoStyle = {
  marginTop: '0.5rem',
  fontSize: '0.9rem',
  color: '#666',
};

const progressContainerStyle = {
  marginTop: '1rem',
};

const progressBarStyle = {
  width: '100%',
  height: '20px',
  backgroundColor: '#ecf0f1',
  borderRadius: '10px',
  overflow: 'hidden',
};

const progressFillStyle = {
  height: '100%',
  backgroundColor: '#3498db',
  transition: 'width 0.3s ease',
};

const progressTextStyle = {
  textAlign: 'center',
  marginTop: '0.5rem',
  fontSize: '0.9rem',
  color: '#666',
};

const buttonStyle = {
  padding: '0.75rem',
  backgroundColor: '#27ae60',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '1rem',
  cursor: 'pointer',
  marginTop: '0.5rem',
};

export default Upload;
