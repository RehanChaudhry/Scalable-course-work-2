import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../config/api';

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchVideos();
  }, [currentPage, searchTerm]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/videos', {
        params: {
          page: currentPage,
          limit: 12,
          search: searchTerm,
        },
      });
      setVideos(response.data.videos);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchVideos();
  };

  if (loading) {
    return <div style={loadingStyle}>Loading videos...</div>;
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1>Latest Videos</h1>
        <form onSubmit={handleSearch} style={searchFormStyle}>
          <input
            type='text'
            placeholder='Search videos...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={searchInputStyle}
          />
          <button type='submit' style={searchButtonStyle}>
            Search
          </button>
        </form>
      </div>

      {videos.length === 0 ? (
        <div style={emptyStateStyle}>
          <h2>No videos found</h2>
          <p>Be the first to upload a video!</p>
        </div>
      ) : (
        <>
          <div style={videoGridStyle}>
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div style={paginationStyle}>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={!pagination.hasPrev}
                style={paginationButtonStyle}
              >
                Previous
              </button>
              <span style={pageInfoStyle}>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={!pagination.hasNext}
                style={paginationButtonStyle}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const VideoCard = ({ video }) => {
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef(null);

  const handleMouseEnter = async (e) => {
    // Clear any existing timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    // Add a small delay before playing to prevent rapid hover events
    hoverTimeoutRef.current = setTimeout(async () => {
      try {
        const videoElement = e.target;
        if (videoElement && videoElement.paused) {
          setIsHovered(true);
          await videoElement.play();
        }
      } catch (error) {
        // Silently handle play interruption errors
        if (error.name !== 'AbortError') {
          console.debug('Video play interrupted:', error.message);
        }
      }
    }, 200); // 200ms delay
  };

  const handleMouseLeave = (e) => {
    // Clear any pending play timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    try {
      const videoElement = e.target;
      if (videoElement && !videoElement.paused) {
        videoElement.pause();
        videoElement.currentTime = 0; // Reset to beginning
      }
      setIsHovered(false);
    } catch (error) {
      // Silently handle pause errors
      console.debug('Video pause error:', error.message);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  return (
    <Link to={`/video/${video._id}`} style={cardStyle}>
      <div style={videoCardStyle}>
        <div style={thumbnailStyle}>
          <video
            src={video.videoUrl}
            style={videoThumbnailStyle}
            muted
            preload='metadata'
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          />
          <div style={durationStyle}>{formatDuration(video.duration)}</div>
        </div>
        <div style={cardContentStyle}>
          <h3 style={titleStyle}>{video.title}</h3>
          <p style={creatorStyle}>by {video.creator.username}</p>
          <div style={metadataStyle}>
            <span>{video.genre}</span>
            <span>{video.ageRating}</span>
            <span>{video.views} views</span>
          </div>
          <div style={engagementStyle}>
            <span>👍 {video.likes.length}</span>
            <span>💬 {video.comments.length}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Styles
const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '2rem 1rem',
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '2rem',
  flexWrap: 'wrap',
  gap: '1rem',
};

const searchFormStyle = {
  display: 'flex',
  gap: '0.5rem',
};

const searchInputStyle = {
  padding: '0.5rem',
  border: '1px solid #ddd',
  borderRadius: '4px',
  minWidth: '200px',
};

const searchButtonStyle = {
  padding: '0.5rem 1rem',
  backgroundColor: '#3498db',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const videoGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const cardStyle = {
  textDecoration: 'none',
  color: 'inherit',
};

const videoCardStyle = {
  backgroundColor: 'white',
  borderRadius: '8px',
  overflow: 'hidden',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  transition: 'transform 0.2s',
  ':hover': {
    transform: 'translateY(-2px)',
  },
};

const thumbnailStyle = {
  position: 'relative',
  width: '100%',
  height: '160px',
  backgroundColor: '#000',
};

const videoThumbnailStyle = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const durationStyle = {
  position: 'absolute',
  bottom: '8px',
  right: '8px',
  backgroundColor: 'rgba(0,0,0,0.8)',
  color: 'white',
  padding: '2px 6px',
  borderRadius: '3px',
  fontSize: '0.8rem',
};

const cardContentStyle = {
  padding: '1rem',
};

const titleStyle = {
  fontSize: '1rem',
  fontWeight: 'bold',
  marginBottom: '0.5rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const creatorStyle = {
  color: '#666',
  fontSize: '0.9rem',
  marginBottom: '0.5rem',
};

const metadataStyle = {
  display: 'flex',
  gap: '0.5rem',
  fontSize: '0.8rem',
  color: '#888',
  marginBottom: '0.5rem',
};

const engagementStyle = {
  display: 'flex',
  gap: '1rem',
  fontSize: '0.8rem',
  color: '#666',
};

const paginationStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '1rem',
  marginTop: '2rem',
};

const paginationButtonStyle = {
  padding: '0.5rem 1rem',
  backgroundColor: '#3498db',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const pageInfoStyle = {
  fontSize: '0.9rem',
  color: '#666',
};

const loadingStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '400px',
  fontSize: '1.2rem',
};

const emptyStateStyle = {
  textAlign: 'center',
  padding: '3rem',
  color: '#666',
};

export default Home;
