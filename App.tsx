import React, { useState, useRef, useEffect } from 'react';
import { useTranscription } from './hooks/useTranscription';
import { useLicense } from './hooks/useLicense';
import { Header } from './components/Header';
import { PrescriptionSheet } from './components/PrescriptionSheet';
import { ControlButton } from './components/ControlButton';
import { LicenseManager } from './components/LicenseManager';
import { MicrophoneIcon, StopIcon, PrintIcon, TrashIcon, UserCircleIcon, ExportIcon } from './components/Icons';

const App: React.FC = () => {
  const {
    isRecording,
    finalTranscription,
    interimTranscription,
    startRecording,
    stopRecording,
    clearTranscription,
    error: transcriptionError,
  } = useTranscription();
  
  const license = useLicense();
  const [isLicenseManagerOpen, setIsLicenseManagerOpen] = useState(false);
  const licenseManagerRef = useRef<HTMLDivElement>(null);
  
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = window.setInterval(() => {
        setElapsedTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setElapsedTime(0);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  useEffect(() => {
    const handleAfterPrint = () => {
      // Only clear if there was a final transcription to print
      if (finalTranscription.length > 0) {
        clearTranscription();
      }
    };

    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [clearTranscription, finalTranscription]);

  // Effect to handle clicks outside the license manager
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (licenseManagerRef.current && !licenseManagerRef.current.contains(event.target as Node)) {
        setIsLicenseManagerOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };
  
  const handlePrint = () => {
    window.print();
  };

  const handleClear = () => {
    clearTranscription();
  };

  const handleExport = () => {
    if (!finalTranscription) return;

    const blob = new Blob([finalTranscription], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const date = new Date().toISOString().split('T')[0];
    link.download = `prescription-${date}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleStartRecording = () => {
    if (!license.isRecordDisabled) {
      startRecording();
    }
  }

  const hasTranscription = finalTranscription.length > 0 || interimTranscription.length > 0;

  return (
    <div className="min-h-screen font-sans text-slate-800 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl mx-auto relative">
        <div className="absolute top-0 right-0 z-10" ref={licenseManagerRef}>
           <button
            onClick={() => setIsLicenseManagerOpen(prev => !prev)}
            className="p-1 rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-expanded={isLicenseManagerOpen}
            aria-controls="license-manager"
            aria-label="Toggle License Manager"
          >
            <UserCircleIcon />
          </button>
          {isLicenseManagerOpen && (
            <div id="license-manager" className="absolute top-full right-0 mt-2">
              <LicenseManager license={license} />
            </div>
          )}
        </div>
        <Header />

        <main className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-6">
          {(transcriptionError || license.message) && (
            <div 
              className={`border-l-4 p-4 ${license.message ? 'bg-yellow-100 border-yellow-500 text-yellow-700' : 'bg-red-100 border-red-500 text-red-700'}`} 
              role="alert"
            >
              <p className="font-bold">{license.message ? 'Subscription Status' : 'Error'}</p>
              <p>{license.message || transcriptionError}</p>
            </div>
          )}

          <div className="relative">
             <PrescriptionSheet 
                finalTranscription={finalTranscription} 
                interimTranscription={interimTranscription} 
              />
             {isRecording && (
                <div className="absolute top-4 right-4 flex items-center space-x-2 bg-red-500 text-white rounded-full px-3 py-1 text-sm font-semibold">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                    </span>
                    <span>{formatTime(elapsedTime)}</span>
                </div>
            )}
          </div>
          
          <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm text-slate-500">
                {isRecording 
                  ? 'Recording in progress... Click stop when finished.'
                  : (hasTranscription ? 'Review the prescription below or start a new recording.' : 'Press record to begin dictating the prescription.')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ControlButton
                onClick={handleClear}
                disabled={isRecording || !hasTranscription}
                variant="secondary"
                aria-label="Clear transcription"
              >
                <TrashIcon />
                Clear
              </ControlButton>
              <ControlButton
                onClick={handleExport}
                disabled={isRecording || !finalTranscription}
                variant="secondary"
                aria-label="Export transcription as a text file"
              >
                <ExportIcon />
                Export
              </ControlButton>
              <ControlButton
                onClick={handlePrint}
                disabled={isRecording || !finalTranscription}
                variant="secondary"
                aria-label="Print prescription"
              >
                <PrintIcon />
                Print
              </ControlButton>
              {!isRecording ? (
                <ControlButton 
                  onClick={handleStartRecording} 
                  variant="primary" 
                  aria-label="Start recording"
                  disabled={license.isRecordDisabled}
                >
                  <MicrophoneIcon />
                  Record
                </ControlButton>
              ) : (
                <ControlButton onClick={stopRecording} variant="danger" aria-label="Stop recording">
                  <StopIcon />
                  Stop
                </ControlButton>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;