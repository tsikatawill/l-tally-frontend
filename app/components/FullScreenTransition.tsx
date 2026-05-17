import { useEffect } from "react";

interface Props {
  message: string;
  bgClass: string;
  textClass: string;
  duration: number;
  onComplete: () => void;
}

export default function FullScreenTransition({ message, bgClass, textClass, duration, onComplete }: Props) {
  useEffect(() => {
    const t = setTimeout(onComplete, duration);
    return () => clearTimeout(t);
  }, [duration, onComplete]);

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${bgClass}`}>
      <h1
        className={`text-6xl md:text-9xl font-black uppercase text-center px-8 ${textClass}`}
        style={{ textShadow: "8px 8px 0 rgba(0,0,0,0.25)" }}
      >
        {message}
      </h1>
    </div>
  );
}
