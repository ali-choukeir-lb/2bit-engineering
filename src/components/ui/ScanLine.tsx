const scanKeyframes = `
  @keyframes scan {
    0%   { top: 0%;    opacity: 1; }
    90%  {             opacity: 1; }
    100% { top: 100%;  opacity: 0; }
  }
`;

export function ScanLine() {
  return (
    <>
      <style>{scanKeyframes}</style>
      <div
        aria-hidden
        className="absolute left-0 right-0 h-0.5 pointer-events-none
                   bg-gradient-to-r from-transparent via-blue-500/70 to-transparent"
        style={{ animation: "scan 4s linear infinite" }}
      />
    </>
  );
}
