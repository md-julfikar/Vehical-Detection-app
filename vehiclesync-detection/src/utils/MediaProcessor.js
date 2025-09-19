/**
 * Vanilla JavaScript utility for video and camera processing
 */
class MediaProcessor {
  constructor(options = {}) {
    this.videoElement = options.videoElement || null;
    this.canvasElement = document.createElement('canvas');
    this.canvasContext = this.canvasElement.getContext('2d', { alpha: false });
    this.webSocket = null;
    this.isProcessing = false;
    this.lastFrameTime = 0;
    this.animationFrameId = null;
    this.targetFps = options.targetFps || 24;
    this.quality = options.quality || 0.6;
    this.width = options.width || 640;
    this.height = options.height || 360;
    this.logger = options.logger || console.log;
    this.onFrame = options.onFrame || null;
    this.onError = options.onError || null;
    this.onMessage = options.onMessage || null;
    this.onConnectionStateChange = options.onConnectionStateChange || null;
    
    // Initialize canvas size
    this.canvasElement.width = this.width;
    this.canvasElement.height = this.height;
  }

  /**
   * Initialize video element with a file
   */
  initVideo(file) {
    return new Promise((resolve, reject) => {
      if (!this.videoElement) {
        reject(new Error('No video element provided'));
        return;
      }
      
      try {
        // Create object URL for video
        const videoURL = URL.createObjectURL(file);
        this.videoElement.src = videoURL;
        this.videoElement.load();
        
        this.logger(`Created video URL: ${videoURL}`);
        
        const handleLoadedData = () => {
          this.videoElement.removeEventListener('loadeddata', handleLoadedData);
          resolve(videoURL);
        };
        
        this.videoElement.addEventListener('loadeddata', handleLoadedData, { once: true });
        
        this.videoElement.addEventListener('error', (e) => {
          const error = e.target.error || new Error('Unknown video error');
          this.logger(`Video error: ${error.message}`);
          if (this.onError) this.onError(error);
          reject(error);
        }, { once: true });
      } catch (error) {
        this.logger(`Video initialization error: ${error.message}`);
        if (this.onError) this.onError(error);
        reject(error);
      }
    });
  }

  /**
   * Connect to WebSocket with binary support
   */
  connectWebSocket(url, initialMessage = null) {
    return new Promise((resolve, reject) => {
      try {
        // Close existing WebSocket if any
        this.closeWebSocket();
        
        this.logger(`Connecting to WebSocket: ${url}`);
        this.webSocket = new WebSocket(url);
        this.webSocket.binaryType = 'arraybuffer';
        
        // Connection timeout
        const connectionTimeout = setTimeout(() => {
          if (this.webSocket && this.webSocket.readyState !== WebSocket.OPEN) {
            const timeoutError = new Error('WebSocket connection timeout');
            this.logger(timeoutError.message);
            if (this.onError) this.onError(timeoutError);
            this.closeWebSocket();
            reject(timeoutError);
          }
        }, 10000);
        
        this.webSocket.onopen = () => {
          this.logger('WebSocket connected');
          clearTimeout(connectionTimeout);
          
          if (this.onConnectionStateChange) {
            this.onConnectionStateChange(true);
          }
          
          // Send initial message if provided
          if (initialMessage) {
            if (typeof initialMessage === 'object') {
              this.webSocket.send(JSON.stringify(initialMessage));
            } else {
              this.webSocket.send(initialMessage);
            }
            this.logger('Sent initial configuration');
          }
          
          // Setup heartbeat
          this.heartbeatInterval = setInterval(() => {
            if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
              this.webSocket.send(JSON.stringify({ type: 'heartbeat', timestamp: Date.now() }));
              this.logger('Sent heartbeat');
            } else {
              clearInterval(this.heartbeatInterval);
            }
          }, 30000);
          
          // Wait a bit before resolving to ensure backend is ready
          setTimeout(() => {
            resolve(this.webSocket);
          }, 1000);
        };
        
        this.webSocket.onmessage = (event) => {
          try {
            if (typeof event.data === 'string') {
              const msg = JSON.parse(event.data);
              if (this.onMessage) {
                this.onMessage(msg);
              }
            }
          } catch (e) {
            this.logger(`Error processing message: ${e.message}`);
          }
        };
        
        this.webSocket.onerror = (error) => {
          this.logger(`WebSocket error: ${error}`);
          if (this.onError) this.onError(error);
          reject(error);
        };
        
        this.webSocket.onclose = (event) => {
          this.logger(`WebSocket closed with code: ${event.code}`);
          clearTimeout(connectionTimeout);
          clearInterval(this.heartbeatInterval);
          
          if (this.onConnectionStateChange) {
            this.onConnectionStateChange(false);
          }
          
          if (this.isProcessing) {
            this.stopProcessing();
          }
        };
      } catch (error) {
        this.logger(`WebSocket initialization error: ${error.message}`);
        if (this.onError) this.onError(error);
        reject(error);
      }
    });
  }

  /**
   * Start video playback and begin processing frames
   */
  startVideoProcessing() {
    return new Promise((resolve, reject) => {
      if (!this.videoElement || !this.videoElement.src) {
        const error = new Error('No video source available');
        this.logger(error.message);
        if (this.onError) this.onError(error);
        reject(error);
        return;
      }
      
      if (!this.webSocket || this.webSocket.readyState !== WebSocket.OPEN) {
        const error = new Error('WebSocket not connected');
        this.logger(error.message);
        if (this.onError) this.onError(error);
        reject(error);
        return;
      }
      
      this.isProcessing = true;
      
      try {
        this.videoElement.play()
          .then(() => {
            this.logger('Video playback started');
            // Start the frame capture loop after a small delay
            setTimeout(() => {
              this.startFrameCapture();
              resolve();
            }, 200);
          })
          .catch(error => {
            this.logger(`Video play error: ${error.message}`);
            if (this.onError) this.onError(error);
            this.isProcessing = false;
            reject(error);
          });
      } catch (error) {
        this.logger(`Video processing error: ${error.message}`);
        if (this.onError) this.onError(error);
        this.isProcessing = false;
        reject(error);
      }
    });
  }

  /**
   * Start camera stream and begin processing frames
   */
  startCameraProcessing(constraints = { video: { width: 640, height: 480 } }) {
    return new Promise(async (resolve, reject) => {
      if (!this.videoElement) {
        const error = new Error('No video element provided');
        this.logger(error.message);
        if (this.onError) this.onError(error);
        reject(error);
        return;
      }
      
      if (!this.webSocket || this.webSocket.readyState !== WebSocket.OPEN) {
        const error = new Error('WebSocket not connected');
        this.logger(error.message);
        if (this.onError) this.onError(error);
        reject(error);
        return;
      }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        this.videoElement.srcObject = stream;
        
        const playPromise = this.videoElement.play();
        await playPromise;
        
        this.logger('Camera stream started');
        this.isProcessing = true;
        
        // Start the frame capture loop after a small delay
        setTimeout(() => {
          this.startFrameCapture();
          resolve(stream);
        }, 200);
      } catch (error) {
        this.logger(`Camera initialization error: ${error.message}`);
        if (this.onError) this.onError(error);
        reject(error);
      }
    });
  }

  /**
   * Start capturing frames from video/camera
   */
  startFrameCapture() {
    this.lastFrameTime = 0;
    this.captureFrame();
  }

  /**
   * Main frame capture method that runs in animation loop
   */
  captureFrame(timestamp) {
    // Stop capturing if no longer processing
    if (!this.isProcessing) {
      this.logger('Frame capturing stopped: no longer processing');
      return;
    }
    
    // Schedule next frame immediately
    this.animationFrameId = requestAnimationFrame(this.captureFrame.bind(this));
    
    // Check video and WebSocket availability
    if (!this.videoElement || 
        (this.videoElement.readyState < 2) || 
        !this.webSocket || 
        this.webSocket.readyState !== WebSocket.OPEN) {
      return;
    }
    
    // Check if video is paused
    if (this.videoElement.paused || this.videoElement.ended) {
      if (this.videoElement.src && !this.videoElement.srcObject) {
        // Only try to restart file videos, not camera streams
        this.logger('Video paused/ended, attempting to restart');
        this.videoElement.play().catch(error => {
          this.logger(`Restart play error: ${error.message}`);
        });
      }
      return;
    }
    
    // Control frame rate
    if (timestamp) {
      const deltaTime = timestamp - this.lastFrameTime;
      const targetInterval = 1000 / this.targetFps;
      if (deltaTime < targetInterval) {
        return;
      }
      this.lastFrameTime = timestamp;
    }
    
    try {
      // Draw current frame to canvas
      this.canvasContext.drawImage(
        this.videoElement, 
        0, 0, 
        this.canvasElement.width, 
        this.canvasElement.height
      );
      
      // Convert to blob
      this.canvasElement.toBlob(
        (blob) => {
          if (!blob || !this.isProcessing) {
            return;
          }
          
          // Send frame to server via WebSocket
          if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
            blob.arrayBuffer()
              .then(buffer => {
                this.webSocket.send(buffer);
                this.logger(`Sent frame (${blob.size} bytes)`);
              })
              .catch(error => {
                this.logger(`Buffer error: ${error.message}`);
              });
          }
        },
        'image/jpeg',
        this.quality
      );
    } catch (error) {
      this.logger(`Frame capture error: ${error.message}`);
    }
  }

  /**
   * Stop processing and clean up resources
   */
  stopProcessing() {
    this.isProcessing = false;
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    if (this.videoElement) {
      if (this.videoElement.srcObject) {
        // Stop camera tracks if active
        this.videoElement.srcObject.getTracks().forEach(track => track.stop());
        this.videoElement.srcObject = null;
      } else if (this.videoElement.src) {
        // Reset video file if active
        const currentSrc = this.videoElement.src;
        this.videoElement.pause();
        this.videoElement.removeAttribute('src');
        this.videoElement.load();
        
        // Revoke object URL if created
        if (currentSrc.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(currentSrc);
            this.logger('Revoked object URL');
          } catch (e) {
            this.logger(`Error revoking URL: ${e.message}`);
          }
        }
      }
    }
    
    this.logger('Processing stopped and resources cleaned up');
  }

  /**
   * Close WebSocket connection
   */
  closeWebSocket() {
    if (this.webSocket) {
      if (this.webSocket.readyState === WebSocket.OPEN || 
          this.webSocket.readyState === WebSocket.CONNECTING) {
        this.webSocket.close();
        this.logger('WebSocket connection closed');
      }
      this.webSocket = null;
    }
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Clean up all resources
   */
  destroy() {
    this.stopProcessing();
    this.closeWebSocket();
    this.videoElement = null;
    this.canvasContext = null;
    this.canvasElement = null;
  }
}

export default MediaProcessor;
