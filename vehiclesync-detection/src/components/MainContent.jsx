// function MainContent({
//   vehicleCount,
//   errorMessage,
//   isLoading,
//   frameSrc,
//   progress,
//   currentSource,
//   handleVideoUpload,
//   startCamera,
//   stopCamera,
//   isProcessing,
//   videoRef,
//   cameraRef,
//   toggleSidebar,
// }) {  
//   return (
//     <main className="p-4 sm:p-6 lg:p-8 w-full flex-grow overflow-auto">
//       <div className="w-full mx-auto flex flex-col h-full">
//         <div className="flex justify-between items-center mb-4">
//           <button
//             className="lg:hidden text-[var(--text)] text-lg p-2 rounded-md hover:bg-[var(--card-bg)] transition-colors"
//             onClick={toggleSidebar}
//             aria-label="Open sidebar"
//           >
//             <i className="fas fa-bars"></i>
//           </button>
//           <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[var(--text)] text-center lg:text-left flex-1 lg:ml-0">
//             Real-Time Vehicle Detection
//           </h1>
//           <div className="w-8 lg:hidden"></div>
//         </div>
//         <div className="bg-[var(--card-bg)] rounded-xl p-4 sm:p-6 shadow-custom hover:shadow-lg transition-all duration-300 flex-grow flex flex-col mb-6">
//           <p className="text-center text-[var(--text-muted)] mb-4 max-w-4xl mx-auto">
//             Analyze traffic in real-time with AI-powered vehicle detection.
//           </p>
//           <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-4 flex-wrap">
//             <div className="relative group w-full sm:w-auto">
//               <label className="block text-[var(--text-muted)] text-sm mb-1 ml-1">Upload Video</label>
//               <input
//                 type="file"
//                 accept="video/*"
//                 className="w-full sm:w-64 bg-transparent border border-[var(--text-muted)] text-[var(--text)] rounded-md p-2 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 file:mr-2 file:py-1 file:px-2 file:border-0 file:rounded-md file:bg-[var(--primary)] file:text-white hover:file:bg-[var(--primary-dark)] file:cursor-pointer"
//                 onChange={(e) => handleVideoUpload(e.target.files[0])}
//                 aria-label="Upload video file"
//                 disabled={isProcessing && currentSource === 'camera'}
//               />
//               <span className="absolute left-1/2 -translate-x-1/2 -translate-y-full bottom-full mb-2 w-48 bg-[var(--card-bg)] text-[var(--text)] text-center text-sm rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-custom pointer-events-none z-10">
//                 Select an MP4 or AVI video for vehicle detection
//               </span>
//             </div>
//             <div className="flex gap-2 w-full sm:w-auto justify-center">
//               {(!isProcessing || currentSource !== 'camera') && (
//                 <button
//                   className="bg-[var(--primary)] text-white px-4 py-2 rounded-md font-semibold hover:bg-[var(--primary-dark)] hover:shadow-lg transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
//                   onClick={startCamera}
//                   disabled={isProcessing && currentSource === 'video'}
//                 >
//                   <i className="fas fa-video"></i>
//                   <span>Use Camera</span>
//                 </button>
//               )}
//               {isProcessing && currentSource === 'camera' && (
//                 <button
//                   className="bg-red-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-red-600 hover:shadow-lg transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
//                   onClick={stopCamera}
//                 >
//                   <i className="fas fa-stop-circle"></i>
//                   <span>Stop Camera</span>
//                 </button>
//               )}
//             </div>
//           </div>
//           {progress > 0 && (
//             <div className="w-full h-2 bg-[var(--text-muted)]/20 rounded-full overflow-hidden mb-4">
//               <div
//                 className="h-full bg-[var(--primary)] transition-all duration-200 rounded-full"
//                 style={{ width: `${progress}%` }}
//               ></div>
//             </div>
//           )}
//           {errorMessage && (
//             <div className="bg-red-500/10 border border-red-500/30 rounded-md p-3 mb-4">
//               <p className="text-red-400 text-sm text-center font-medium">{errorMessage}</p>
//             </div>
//           )}
//           <div className="relative text-center w-full mx-auto flex-grow flex flex-col justify-center">
//             <div
//               className={`absolute inset-0 bg-[var(--background)]/70 flex items-center justify-center rounded-lg transition-opacity duration-200 z-10 ${
//                 isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
//               }`}
//             >
//               <div className="w-12 h-12 border-4 border-[var(--text-muted)] border-t-[var(--primary)] rounded-full animate-spin"></div>
//             </div>
//             {frameSrc ? (
//               <div className="flex-grow flex items-center justify-center py-2">
//                 <img
//                   src={frameSrc}
//                   alt="Live annotated frame"
//                   className="w-full max-w-4xl h-auto max-h-[60vh] object-contain rounded-lg border border-[var(--text-muted)] transition-all duration-200 shadow-md"
//                   style={{ opacity: isLoading ? 0.5 : 1 }}
//                 />
//               </div>
//             ) : (
//               <div className="w-full max-w-4xl mx-auto aspect-video flex-grow flex items-center justify-center bg-[var(--background)]/30 rounded-lg border border-[var(--text-muted)] max-h-[60vh]">
//                 <p className="text-[var(--text-muted)]">No video stream available</p>
//               </div>
//             )}
//             <div className="mt-4 bg-[var(--background)] text-[var(--primary)] px-4 py-2 rounded-lg inline-flex items-center gap-2 shadow-custom">
//               <i className="fas fa-car"></i>
//               <span className="text-xl font-semibold">Vehicle Count: {vehicleCount}</span>
//             </div>
//           </div>
//           <video 
//             ref={videoRef} 
//             className="hidden" 
//             muted 
//             loop 
//             playsInline 
//             preload="auto"
//             controls={false}
//             crossOrigin="anonymous"
//           ></video>
//           <video 
//             ref={cameraRef} 
//             className="hidden" 
//             muted 
//             playsInline
//             controls={false}
//           ></video>
//         </div>
//       </div>
//     </main>
//   );
// }

// export default MainContent;




function MainContent({
  vehicleCount,
  errorMessage,
  isLoading,
  frameSrc,
  progress,
  currentSource,
  handleVideoUpload,
  startCamera,
  stopCamera,
  isProcessing,
  videoRef,
  cameraRef,
  toggleSidebar,
}) {  
  return (
    <main className="p-4 sm:p-6 lg:p-8 w-full flex-grow overflow-auto">
      <div className="w-full mx-auto flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <button
            className="lg:hidden text-[var(--text)] text-lg p-2 rounded-md hover:bg-[var(--card-bg)] transition-colors"
            onClick={toggleSidebar}
            aria-label="Open sidebar"
          >
            <i className="fas fa-bars"></i>
          </button>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[var(--text)] text-center lg:text-left flex-1 lg:ml-0">
            Real-Time Vehicle Detection
          </h1>
          <div className="w-8 lg:hidden"></div>
        </div>
        <div className="bg-[var(--card-bg)] rounded-xl p-4 sm:p-6 shadow-custom hover:shadow-lg transition-all duration-300 flex-grow flex flex-col mb-6">
          <p className="text-center text-[var(--text-muted)] mb-4 max-w-4xl mx-auto">
            Analyze traffic in real-time with AI-powered vehicle detection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-4 flex-wrap">
            <div className="relative group w-full sm:w-auto">
              <label className="block text-[var(--text-muted)] text-sm mb-1 ml-1">Upload Video</label>
              <input
                type="file"
                accept="video/*"
                className="w-full sm:w-64 bg-transparent border border-[var(--text-muted)] text-[var(--text)] rounded-md p-2 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 file:mr-2 file:py-1 file:px-2 file:border-0 file:rounded-md file:bg-[var(--primary)] file:text-white hover:file:bg-[var(--primary-dark)] file:cursor-pointer"
                onChange={(e) => e.target.files[0] && handleVideoUpload(e.target.files[0])}
                aria-label="Upload video file"
                disabled={isProcessing && currentSource === 'camera'}
              />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-full bottom-full mb-2 w-48 bg-[var(--card-bg)] text-[var(--text)] text-center text-sm rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-custom pointer-events-none z-10">
                Select an MP4 or AVI video for vehicle detection
              </span>
            </div>
            <div className="flex gap-2 w-full sm:w-auto justify-center">
              {(!isProcessing || currentSource !== 'camera') && (
                <button
                  className="bg-[var(--primary)] text-white px-4 py-2 rounded-md font-semibold hover:bg-[var(--primary-dark)] hover:shadow-lg transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
                  onClick={startCamera}
                  disabled={isProcessing && currentSource === 'video'}
                >
                  <i className="fas fa-video"></i>
                  <span>Use Camera</span>
                </button>
              )}
              {isProcessing && currentSource === 'camera' && (
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-red-600 hover:shadow-lg transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
                  onClick={stopCamera}
                >
                  <i className="fas fa-stop-circle"></i>
                  <span>Stop Camera</span>
                </button>
              )}
            </div>
          </div>
          {progress > 0 && (
            <div className="w-full h-[5px] bg-[var(--text-muted)]/20 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-[var(--primary)] transition-all duration-200 rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}
          {errorMessage && (
            <p className="text-[#f87171] text-sm text-center font-medium mb-4">
              {errorMessage}
            </p>
          )}
          <div className="relative text-center w-full mx-auto flex-grow flex flex-col justify-center">
            <div
              className={`absolute inset-0 bg-[var(--background)]/70 flex items-center justify-center rounded-lg transition-opacity duration-200 z-10 ${
                isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div className="w-9 h-9 border-4 border-[var(--text-muted)] border-t-[var(--primary)] rounded-full animate-spin"></div>
            </div>
            {frameSrc ? (
              <div className="flex-grow flex items-center justify-center py-2">
                <img
                  src={frameSrc}
                  alt="Live annotated frame"
                  className="w-full max-w-4xl h-auto max-h-[60vh] object-contain rounded-lg border border-[var(--text-muted)] transition-all duration-200 shadow-md"
                  style={{ opacity: isLoading ? 0.5 : 1 }}
                />
              </div>
            ) : (
              <div className="w-full max-w-4xl mx-auto aspect-video flex-grow flex items-center justify-center bg-[var(--background)]/30 rounded-lg border border-[var(--text-muted)] max-h-[60vh]">
                <p className="text-[var(--text-muted)]">No video stream available</p>
              </div>
            )}
            <div className="mt-4 bg-[var(--background)] text-[var(--primary)] px-4 py-2 rounded-lg inline-flex items-center gap-2 shadow-custom">
              <i className="fas fa-car"></i>
              <span className="text-[1.5rem] font-semibold">Vehicle Count: {vehicleCount}</span>
            </div>
          </div>
          <video 
            ref={videoRef} 
            className="hidden" 
            muted 
            loop 
            playsInline 
            preload="auto"
            controls={false}
            crossOrigin="anonymous"
          ></video>
          <video 
            ref={cameraRef} 
            className="hidden" 
            muted 
            playsInline
            controls={false}
          ></video>
        </div>
      </div>
    </main>
  );
}

export default MainContent;