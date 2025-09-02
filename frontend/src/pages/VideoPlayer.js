import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';

const VideoPlayer = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    fetchVideo();
  }, [id]);

  const fetchVideo = async () => {
    try {
      const response = await api.get(`/api/videos/${id}`);
      setVideo(response.data.video);
    } catch (error) {
      setError('Video not found');
      console.error('Error fetching video:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await api.post(`/api/videos/${id}/like`);
      setVideo((prev) => ({
        ...prev,
        likes: { length: response.data.likes },
        dislikes: { length: response.data.dislikes },
        userLiked: response.data.userLiked,
        userDisliked: response.data.userDisliked,
      }));
    } catch (error) {
      console.error('Error liking video:', error);
    }
  };

  const handleDislike = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await api.post(`/api/videos/${id}/dislike`);
      setVideo((prev) => ({
        ...prev,
        likes: { length: response.data.likes },
        dislikes: { length: response.data.dislikes },
        userLiked: response.data.userLiked,
        userDisliked: response.data.userDisliked,
      }));
    } catch (error) {
      console.error('Error disliking video:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !isAuthenticated) return;

    setSubmittingComment(true);
    try {
      const response = await api.post(`/api/videos/${id}/comment`, {
        text: newComment,
      });

      setVideo((prev) => ({
        ...prev,
        comments: [...prev.comments, response.data.comment],
      }));
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return <div style={loadingStyle}>Loading video...</div>;
  }

  if (error) {
    return <div style={errorStyle}>{error}</div>;
  }

  return (
    <div style={containerStyle}>
      <div style={videoSectionStyle}>
        <video src={video.videoUrl} controls style={videoStyle} autoPlay />

        <div style={videoInfoStyle}>
          <h1 style={titleStyle}>{video.title}</h1>
          <div style={metadataStyle}>
            <span>by {video.creator.username}</span>
            <span>{video.views} views</span>
            <span>{video.genre}</span>
            <span>{video.ageRating}</span>
          </div>

          <div style={actionsStyle}>
            <button
              onClick={handleLike}
              style={{
                ...actionButtonStyle,
                backgroundColor: video.userLiked ? '#27ae60' : '#ecf0f1',
              }}
              disabled={!isAuthenticated}
            >
              👍 {video.likes.length}
            </button>
            <button
              onClick={handleDislike}
              style={{
                ...actionButtonStyle,
                backgroundColor: video.userDisliked ? '#e74c3c' : '#ecf0f1',
              }}
              disabled={!isAuthenticated}
            >
              👎 {video.dislikes.length}
            </button>
          </div>

          {video.description && (
            <div style={descriptionStyle}>
              <h3>Description</h3>
              <p>{video.description}</p>
            </div>
          )}

          <div style={additionalInfoStyle}>
            <p>
              <strong>Publisher:</strong> {video.publisher}
            </p>
            <p>
              <strong>Producer:</strong> {video.producer}
            </p>
            {video.tags.length > 0 && (
              <div>
                <strong>Tags:</strong>
                {video.tags.map((tag, index) => (
                  <span key={index} style={tagStyle}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={commentsSectionStyle}>
        <h3>Comments ({video.comments.length})</h3>

        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} style={commentFormStyle}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder='Add a comment...'
              style={commentTextareaStyle}
              rows='3'
            />
            <button
              type='submit'
              disabled={submittingComment || !newComment.trim()}
              style={commentSubmitStyle}
            >
              {submittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        ) : (
          <p style={loginPromptStyle}>Please log in to comment</p>
        )}

        <div style={commentsListStyle}>
          {video.comments.map((comment) => (
            <div key={comment._id} style={commentStyle}>
              <div style={commentHeaderStyle}>
                <strong>{comment.user.username}</strong>
                <span style={commentDateStyle}>
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={commentTextStyle}>{comment.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Styles
const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '2rem 1rem',
};

const videoSectionStyle = {
  marginBottom: '2rem',
};

const videoStyle = {
  width: '100%',
  maxHeight: '600px',
  backgroundColor: '#000',
  borderRadius: '8px',
};

const videoInfoStyle = {
  marginTop: '1rem',
};

const titleStyle = {
  fontSize: '1.5rem',
  marginBottom: '0.5rem',
  color: '#2c3e50',
};

const metadataStyle = {
  display: 'flex',
  gap: '1rem',
  color: '#666',
  fontSize: '0.9rem',
  marginBottom: '1rem',
  flexWrap: 'wrap',
};

const actionsStyle = {
  display: 'flex',
  gap: '0.5rem',
  marginBottom: '1rem',
};

const actionButtonStyle = {
  padding: '0.5rem 1rem',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.9rem',
};

const descriptionStyle = {
  marginBottom: '1rem',
};

const additionalInfoStyle = {
  backgroundColor: '#f8f9fa',
  padding: '1rem',
  borderRadius: '4px',
  marginBottom: '1rem',
};

const tagStyle = {
  display: 'inline-block',
  backgroundColor: '#3498db',
  color: 'white',
  padding: '0.2rem 0.5rem',
  borderRadius: '3px',
  fontSize: '0.8rem',
  marginLeft: '0.5rem',
  marginBottom: '0.25rem',
};

const commentsSectionStyle = {
  borderTop: '1px solid #eee',
  paddingTop: '2rem',
};

const commentFormStyle = {
  marginBottom: '2rem',
};

const commentTextareaStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  resize: 'vertical',
  marginBottom: '0.5rem',
};

const commentSubmitStyle = {
  padding: '0.5rem 1rem',
  backgroundColor: '#3498db',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const loginPromptStyle = {
  color: '#666',
  fontStyle: 'italic',
  marginBottom: '2rem',
};

const commentsListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const commentStyle = {
  backgroundColor: '#f8f9fa',
  padding: '1rem',
  borderRadius: '4px',
};

const commentHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '0.5rem',
};

const commentDateStyle = {
  color: '#666',
  fontSize: '0.8rem',
};

const commentTextStyle = {
  margin: 0,
};

const loadingStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '400px',
  fontSize: '1.2rem',
};

const errorStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '400px',
  fontSize: '1.2rem',
  color: '#e74c3c',
};

export default VideoPlayer;
