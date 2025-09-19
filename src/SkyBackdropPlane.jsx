import React, { useEffect, useState } from 'react';
import ShadertoyReact from 'shadertoy-react';

import dayShader from './skyDay.glsl';
import sunsetShader from './skySunset.glsl';
import nightShader from './skyNight.glsl';
import rainShader from './skyRain.glsl';

const textureUrls = [
<<<<<<< HEAD
    { url: "/noisefix" }, // iChannel0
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
=======
    { url: "/NoiseTexture.png" },
    { url: "/moon.png" }

];

const shaders = {
    day: dayShader,
    sunset: sunsetShader,
    night: nightShader,
    rain: rainShader,
};

export default function SkyBackdropPlane({ time = 'day' }) {
    const [current, setCurrent] = useState(time);   // Top layer (fading out)
    const [next, setNext] = useState(null);         // Bottom layer (new one)
    const [fading, setFading] = useState(false);

    useEffect(() => {
        if (time !== current) {
            setNext(time);          // Prepare next shader underneath
            setFading(true);        // Begin fade-out of current

            const timeout = setTimeout(() => {
                setCurrent(time);     // Make next shader the current
                setNext(null);        // Remove next slot
                setFading(false);
            }, 500); // match fade duration

            return () => clearTimeout(timeout);
        }
    }, [time]);

    return (
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
            {/* Render the next shader only during transition */}
            {next && (
                <div
                    key={next}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 1,
                        zIndex: 1,
                        pointerEvents: 'none',
                    }}
                >
                    <ShadertoyReact
                        fs={shaders[next]}
                        textures={textureUrls}
                    />
                </div>
            )}

            {/* Current shader fades out if transitioning */}
            <div
                key={current}
                style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: fading ? 0 : 1,
                    transition: 'opacity 0.5s ease-in-out',
                    zIndex: 2,
                    pointerEvents: 'none',
                }}
            >
                <ShadertoyReact
                    fs={shaders[current]}
                    textures={textureUrls}
                />
            </div>
>>>>>>> fe9546e61f9740a03719c980ee1dde1317c38813
        </div>
    );
}
