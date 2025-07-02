// src/SkyBackdropPlane.jsx

import React from 'react';
import { Shader } from 'react-shaders'; // Correct import
import ShadertoyReact from 'shadertoy-react';

// Import the GLSL code as a raw string.
// ?raw is a Vite feature. For CRA, you would need to configure a loader.
import fragmentShader from './skyShader.glsl';

// The textures must be in the /public folder
const textureUrls = [
    { url: "/NoiseTexture.png" },   // iChannel0
    { url: "/moon.png" },      // iChannel1
    { url: "/noisecl.png" }  // iChannel2
];

export default function SkyBackdropPlane() {
    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 0 // Place it in the background
        }}>
            <ShadertoyReact
                fs={fragmentShader}
                textures={textureUrls}

            />
        </div>
    );
}