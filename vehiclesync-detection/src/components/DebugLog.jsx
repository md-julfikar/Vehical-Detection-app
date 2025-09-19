function DebugLog({ logs, isVisible, toggleDebugLog }) {
  return (
    <>
      <div
        className={`fixed bottom-16 right-4 sm:bottom-4 sm:right-4 bg-[var(--card-bg)] text-[var(--text)] p-3 rounded-lg max-w-xs sm:max-w-md max-h-48 sm:max-h-64 overflow-y-auto text-sm shadow-custom transition-all duration-200 z-30 lg:right-8 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="flex justify-between items-center mb-2 sticky top-0 bg-[var(--card-bg)] pb-2 border-b border-[var(--text-muted)]/20">
          <span className="font-semibold flex items-center gap-1">
            <i className="fas fa-bug text-xs"></i> Debug Logs
          </span>
          <button
            onClick={toggleDebugLog}
            className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        {logs.length === 0 ? (
          <p className="text-[var(--text-muted)] italic">No logs yet</p>
        ) : (
          logs.map((log, index) => (
            <p key={index} className="text-xs mb-1 font-mono">{log}</p>
          ))
        )}
      </div>
      <button
        className="fixed bottom-4 right-16 lg:right-20 bg-[var(--card-bg)] text-[var(--text)] p-2 rounded-full hover:bg-[var(--primary)] hover:text-white transition-all duration-200 shadow-md z-30"
        onClick={toggleDebugLog}
        aria-label="Toggle debug log"
      >
        <i className="fas fa-bug"></i>
      </button>
    </>
  );
}

export default DebugLog;