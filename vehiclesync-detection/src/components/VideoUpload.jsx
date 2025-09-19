import { useState, useEffect, useRef } from 'react';
import MediaProcessor from '../utils/MediaProcessor';

function VideoUpload({ logDebug }) {
  const [vehicleCount, setVehicleCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [frameSrc, setFrameSrc] = useState('');
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentVideoId, setCurrentVideoId] = useState(null);

  const videoRef = useRef(null);
  const mediaProcessorRef = useRef(null);

  // Initialize MediaProcessor
  useEffect(() => {
    // Create MediaProcessor instance with callbacks
    mediaProcessorRef.current = new MediaProcessor({
      videoElement: videoRef.current,
      targetFps: 24,
      width: 640,
      height: 360,
      quality: 0.6,
      logger: logDebug,
      onFrame: (frame) => {
        // Not used directly as frames are processed by server
      },
      onError: (error) => {
        setErrorMessage(`Processing error: ${error.message}`);
        setIsLoading(false);
      },
      onMessage: (msg) => {
        if (msg.frame) {
          setFrameSrc(msg.frame);
          setIsLoading(false);
        }
        if (msg.vehicle_count !== undefined) {
          setVehicleCount(msg.vehicle_count);
        }
        if (msg.error) {
          setErrorMessage(`Server error: ${msg.error}`);
        }
      },
      onConnectionStateChange: (isConnected) => {
        if (!isConnected && isProcessing) {
          setIsLoading(false);
          setIsProcessing(false);
        }
      }
    });

    // Clean up on component unmount
    return () => {
      if (mediaProcessorRef.current) {
        mediaProcessorRef.current.destroy();
      }
    };
  }, []);

  // Sync isProcessing state with mediaProcessor
  useEffect(() => {
    // This effect handles changes to isProcessing state
    if (!isProcessing && mediaProcessorRef.current) {
      mediaProcessorRef.current.stopProcessing();
    }
  }, [isProcessing]);

  const handleVideoUpload = async (file) => {
    if (!file) {
      setErrorMessage('Please select a valid video file.');
      return;
    }

    // Stop any existing processing
    if (isProcessing && mediaProcessorRef.current) {
      mediaProcessorRef.current.stopProcessing();
    }
    
    // Reset state
    setErrorMessage('');
    setIsLoading(true);
    setProgress(0);
    setFrameSrc('');
    setVehicleCount(0);
    
    try {
      // Initialize video with file
      await mediaProcessorRef.current.initVideo(file);
      
      // Show upload progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress = Math.min(progress + 10, 90);
        setProgress(progress);
      }, 200);

      // Upload video to server
      const formData = new FormData();
      formData.append('video', file);
      
      const response = await fetch('/api/upload/', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setProgress(100);
      setTimeout(() => setProgress(0), 500);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      const videoId = data.video_id;
      logDebug(`Uploaded video_id: ${videoId}`);
      setCurrentVideoId(videoId);

      // Connect to WebSocket and start processing
      await mediaProcessorRef.current.connectWebSocket(
        `ws://localhost:8000/ws/video/${videoId}/`,
        { fps: 24, source: 'video' }
      );
      
      setIsProcessing(true);
      await mediaProcessorRef.current.startVideoProcessing();
      
    } catch (error) {
      logDebug(`Error: ${error.message}`);
      setErrorMessage(`Failed: ${error.message}`);
      setIsLoading(false);
      setIsProcessing(false);
      
      // Clean up on error
      if (mediaProcessorRef.current) {
        mediaProcessorRef.current.stopProcessing();
      }
    }
  };

  return (
    <>
      <p className="text-center text-[var(--text-muted)] mb-4">
        Analyze traffic in recorded videos with AI-powered vehicle detection.
      </p>
      
      <form
        className="text-center mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          const file = e.target.querySelector('input[type="file"]').files[0];
          if (file) handleVideoUpload(file);
        }}
      >
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-4 flex-wrap">
          <div className="relative group w-full sm:w-auto tooltip-container">
            <input
              type="file"
              accept="video/*"
              className="form-control w-full sm:w-64 bg-transparent border border-[var(--text-muted)] text-[var(--text)] rounded-md p-2"
              required
              aria-label="Upload video file"
              disabled={isProcessing}
            />
            <span className="tooltip-text absolute left-1/2 -translate-x-1/2 -translate-y-full bottom-full mb-2 w-48 bg-[var(--card-bg)] text-[var(--text)] text-center text-sm rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-custom pointer-events-none z-10">
              Select an MP4 or AVI video for vehicle detection
            </span>
          </div>
          
          <button
            type="submit"
            className="upload-btn bg-[var(--primary)] text-white px-4 py-2 rounded-md font-semibold hover:bg-[var(--primary-dark)] hover:shadow-lg transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
            disabled={isProcessing}
          >
            Analyze Video
          </button>
        </div>
        
        {progress > 0 && (
          <div className="progress mt-2 w-full h-[5px] bg-[var(--text-muted)]/20 rounded-full overflow-hidden mb-4">
            <div
              className="progress-bar h-full bg-[var(--primary)] transition-all duration-200 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}
        
        {errorMessage && (
          <p className="text-[#f87171] text-sm text-center font-medium mb-4" style={{ display: 'block' }}>
            {errorMessage}
          </p>
        )}
      </form>
      
      <div className="relative text-center position-relative w-full mx-auto flex-grow flex flex-col justify-center">
        <div
          className="loading-overlay absolute inset-0 bg-[var(--background)]/70 flex items-center justify-center rounded-lg z-10"
          style={{ display: isLoading ? 'flex' : 'none' }}
        >
          <div className="spinner w-9 h-9 border-4 border-[var(--text-muted)] border-t-[var(--primary)] rounded-full animate-spin"></div>
        </div>
        
        {frameSrc ? (
          <img
            id="liveFrame"
            src={frameSrc}
            alt="Live annotated frame"
            className="img-fluid max-w-full h-auto max-h-[60vh] object-contain rounded-lg border border-[var(--text-muted)]"
            style={{ opacity: isLoading ? 0.5 : 1 }}
          />
        ) : (
          <div className="img-fluid w-full max-w-4xl mx-auto aspect-video flex-grow flex items-center justify-center bg-[var(--background)]/30 rounded-lg border border-[var(--text-muted)] max-h-[60vh]">
            <p className="text-[var(--text-muted)]">No video stream available</p>
          </div>
        )}
        
        <div className="flex mt-4 justify-center">
          <p id="vehicleCount" className="bg-[var(--background)] text-[var(--primary)] px-4 py-2 rounded-lg inline-flex items-center gap-2 shadow-custom">
            <i className="fas fa-car"></i>
            <span className="text-[1.5rem] font-semibold">Vehicle Count: {vehicleCount}</span>
          </p>
          
          {currentVideoId && (
            <span className="ml-3 text-xs text-[var(--text-muted)] self-end mb-2">
              ID: {currentVideoId.substring(0, 8)}...
            </span>
          )}
        </div>
      </div>
      
      <video
        ref={videoRef}
        id="hiddenVideo"
        className="hidden"
        muted
        loop
        playsInline
        preload="auto"
        controls={false}
        crossOrigin="anonymous"
      ></video>
    </>
  );
}

export default VideoUpload;
