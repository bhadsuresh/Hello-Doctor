import React from 'react';

interface PrescriptionSheetProps {
  finalTranscription: string;
  interimTranscription: string;
}

/**
 * Parses a transcription string and formats it into React elements.
 * It identifies headers (lines ending with ':') and bulleted lists 
 * (lines starting with '-' or '*').
 * @param text The raw transcription string.
 * @returns An array of React nodes with appropriate formatting.
 */
const renderFormattedTranscription = (text: string): React.ReactNode[] => {
  if (!text) return [];

  const lines = text.split('\n');
  const renderedElements: React.ReactNode[] = [];
  let listItems: string[] = [];

  // A helper function to render any collected list items into a <ul> element.
  const flushList = () => {
    if (listItems.length > 0) {
      renderedElements.push(
        <ul key={`ul-${renderedElements.length}`} className="list-disc list-inside my-2 space-y-1">
          {listItems.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
      listItems = []; // Reset the list
    }
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    
    // Check if the line is a list item
    if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      listItems.push(trimmedLine.substring(2));
    } else {
      // If we were parsing a list, it has now ended. Render it.
      flushList();
      
      // Check for section headers (e.g., "Medications:")
      if (trimmedLine.length > 0 && trimmedLine.endsWith(':')) {
        renderedElements.push(
          <p key={index} className="font-semibold text-slate-800 mt-4 mb-1">{trimmedLine}</p>
        );
      } else if (trimmedLine.length > 0) {
        // This is a regular paragraph of text.
        renderedElements.push(<p key={index}>{trimmedLine}</p>);
      }
    }
  });

  // After the loop, flush any remaining list items.
  flushList();

  return renderedElements;
};


export const PrescriptionSheet: React.FC<PrescriptionSheetProps> = ({ finalTranscription, interimTranscription }) => {
  const hasContent = finalTranscription.length > 0 || interimTranscription.length > 0;
  const formattedFinalTranscription = renderFormattedTranscription(finalTranscription);

  return (
    <div id="print-area" className="bg-white p-6 rounded-lg border-2 border-slate-200 min-h-[300px] print:border-none print:shadow-none print:p-2">
      {/* --- START: Print-only Header --- */}
      <div className="print:block hidden mb-4">
        {/* Doctor Info */}
        <div className="mb-4">
          <h2 className="text-xl font-bold text-black">Dr. Jane Doe</h2>
          <p className="text-sm text-gray-600">123 Health St, Wellness City, MD 12345</p>
        </div>
        
        <div className="border-t border-gray-300 pt-4">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4 mb-2">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase">Patient Name</p>
              {/* Placeholder line for writing */}
              <div className="h-6 border-b border-gray-400"></div>
            </div>
             <div>
              <p className="text-xs font-bold text-gray-500 uppercase">Date of Birth</p>
              {/* Placeholder line for writing */}
              <div className="h-6 border-b border-gray-400"></div>
            </div>
          </div>
          <p className="text-sm text-gray-600">Date: {new Date().toLocaleDateString()}</p>
        </div>
        <div className="mt-4 border-b-2 border-gray-400"></div>
      </div>
      {/* --- END: Print-only Header --- */}

      <div 
        className="prose prose-slate max-w-none text-lg leading-relaxed text-slate-700 print:text-black print:prose-sm"
      >
        {hasContent ? (
          <>
            <div>{formattedFinalTranscription}</div>
            <span className="text-slate-400">{interimTranscription}</span>
          </>
        ) : (
          <p className="text-slate-400 italic">
            Your transcribed prescription will appear here...
          </p>
        )}
      </div>

      {/* --- START: Print-only Footer --- */}
      <div className="print:block hidden mt-10">
        <div className="mt-16 pt-4 border-t border-gray-400">
          <p className="text-sm text-gray-700">Doctor's Signature:</p>
        </div>
      </div>
      {/* --- END: Print-only Footer --- */}
    </div>
  );
};