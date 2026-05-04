import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { FC } from 'react';

export const PostProcessing: FC = () => {
  return (
    <EffectComposer multisampling={4} autoClear={false}>
      {/* Clean bloom for sun, atmospheres, and emissive elements */}
      <Bloom 
        mipmapBlur={false} 
        intensity={1.2} 
        luminanceThreshold={0.5} 
        luminanceSmoothing={0.2}
        radius={0.85}
      />
    </EffectComposer>
  );
};
