import { useState, useEffect, useRef } from 'react';
import MediaProcessor from '../utils/MediaProcessor';

function LiveCamera({ logDebug }) {
  const [vehicleCount, setVehicleCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [frameSrc, setFrameSrc] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  const cameraRef = useRef(null);
  const mediaProcessorRef = useRef(null);

  // Initialize MediaProcessor
  useEffect(() => {
    // Create MediaProcessor instance with callbacks
    mediaProcessorRef.current = new MediaProcessor({
      videoElement: cameraRef.current,
      targetFps: 24,
      width: 640,
      height: 360,
      quality: 0.6,
      logger: logDebug,
      onFrame: (frame) => {
        // Not used directly as frames are processed by server
      },
      onError: (error) => {
        setErrorMessage(`Camera error: ${error.message}`);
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
          stopCamera();
        }
      },
      onConnectionStateChange: (isConnected) => {
        if (!isConnected && isStreaming) {
          stopCamera();
        }
      }
    });

    // Clean up on component unmount
    return () => {
      stopCamera();
      if (mediaProcessorRef.current) {
        mediaProcessorRef.current.destroy();
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      setFrameSrc('');
      setVehicleCount(0);
      
      // First stop any existing camera
      if (isStreaming) {
        stopCamera();
      }

      // Start camera session on server
      const response = await fetch('/api/start-camera/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'camera' }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to start camera session: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const sessionId = data.video_id;
      if (!sessionId) throw new Error('No session ID returned from server');
      logDebug(`Camera session ID: ${sessionId}`);
      setCurrentSessionId(sessionId);
      
      // Connect to WebSocket
      await mediaProcessorRef.current.connectWebSocket(
        `ws://${window.location.host}/ws/live/${sessionId}/`,
        // `ws://localhost:8000/ws/live/${sessionId}/`,
        { fps: 24, source: 'camera' }
      );
      
      // Start camera and processing
      await mediaProcessorRef.current.startCameraProcessing({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });
      
      setIsStreaming(true);
      
    } catch (error) {
      logDebug(`Camera initialization error: ${error.message}`);
      setErrorMessage(
        error.message.includes('Camera access')
          ? 'Failed to access camera. Please ensure permissions are granted.'
          : error.message.includes('session')
          ? `Failed to start camera session: ${error.message}`
          : 'Camera error. Please try again.'
      );
      setIsLoading(false);
      
      // Make sure to clean up on error
      if (mediaProcessorRef.current) {
        mediaProcessorRef.current.stopProcessing();
      }
    }
  };

  const stopCamera = () => {
    logDebug('Stopping camera');
    
    setIsStreaming(false);
    
    // Clean up media processor
    if (mediaProcessorRef.current) {
      mediaProcessorRef.current.stopProcessing();
      mediaProcessorRef.current.closeWebSocket();
    }
    
    setIsLoading(false);
    setFrameSrc('');
    setVehicleCount(0);
    setErrorMessage('');
    setCurrentSessionId(null);
  };

  return (
    <>
      <p className="text-center text-[var(--text-muted)] mb-4">
        Analyze traffic in real-time with AI-powered camera detection.
      </p>
      
      <div className="text-center mb-4">
        {!isStreaming ? (
          <button
            id="cameraBtn"
            className="camera-btn bg-[var(--primary)] text-white px-4 py-2 rounded-md font-semibold hover:bg-[var(--primary-dark)] hover:shadow-lg transition-all duration-200 flex items-center gap-2 mx-auto"
            onClick={startCamera}
            disabled={isLoading}
          >
            <i className="fas fa-video"></i> Use Live Camera
          </button>
        ) : (
          <button
            id="stopBtn"
            className="upload-btn bg-red-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-red-600 hover:shadow-lg transition-all duration-200 flex items-center gap-2 mx-auto"
            onClick={stopCamera}
          >
            <i className="fas fa-stop-circle"></i> Stop Camera
          </button>
        )}
      </div>
      
      {errorMessage && (
        <p className="error-message text-[#f87171] text-sm text-center font-medium mb-4" style={{ display: 'block' }}>
          {errorMessage}
        </p>
      )}
      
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
            <p className="text-[var(--text-muted)]">No camera stream available</p>
          </div>
        )}
        
        <div className="flex mt-4 justify-center">
          <p id="vehicleCount" className="bg-[var(--background)] text-[var(--primary)] px-4 py-2 rounded-lg inline-flex items-center gap-2 shadow-custom">
            <i className="fas fa-car"></i>
            <span className="text-[1.5rem] font-semibold">Vehicle Count: {vehicleCount}</span>
          </p>
          
          {currentSessionId && (
            <span className="ml-3 text-xs text-[var(--text-muted)] self-end mb-2">
              ID: {currentSessionId.substring(0, 8)}...
            </span>
          )}
        </div>
      </div>
      
      <video
        ref={cameraRef}
        id="cameraFeed"
        className="hidden"
        muted
        playsInline
        controls={false}
      ></video>
    </>
  );
}

export default LiveCamera;