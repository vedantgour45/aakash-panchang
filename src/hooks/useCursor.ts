import { useEffect, useState } from 'react';

interface Position {
  x: number;
  y: number;
}

export function useCursor() {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [trail, setTrail] = useState<Position[]>([]);

  useEffect(() => {
    
    const handleMouseMove = (e: MouseEvent) => {
      const newPos = { x: e.clientX, y: e.clientY };
      setPosition(newPos);
      
      setTrail((prev) => {
        const newTrail = [newPos, ...prev];
        return newTrail.slice(0, 8); // keeps 8 points for cometary tail
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return { position, trail };
}
