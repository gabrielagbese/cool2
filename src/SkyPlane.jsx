import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { TextureLoader } from 'three';
import * as THREE from 'three';

export function SkyPlane(props) {
    const materialRef = useRef();
    const { size, mouse } = useThree();

    // State to hold the shader code
    const [vertexShader, setVertexShader] = useState(null);
    const [fragmentShader, setFragmentShader] = useState(null);

    // Load textures from the /public folder
    const [noiseTexture, moonTexture] = useLoader(TextureLoader, [
        '/noisecl.png',
        '/moon.png',
    ]);

    // Fetch shader code on component mount
    useEffect(() => {
        const fetchShaders = async () => {
            // Fetch from the public folder
            const vert = await (await fetch('/shaders/vertex.glsl')).text();
            const frag = await (await fetch('/shaders/fragment.glsl')).text();
            setVertexShader(vert);
            setFragmentShader(frag);
        };
        fetchShaders();
    }, []);

    noiseTexture.wrapS = noiseTexture.wrapT = THREE.RepeatWrapping;

    const uniforms = useMemo(
        () => ({
            u_time: { value: 0.0 },
            u_resolution: { value: new THREE.Vector3(size.width, size.height, 1.0) },
            u_mouse: { value: new THREE.Vector4() },
            u_channel0: { value: noiseTexture },
            u_channel1: { value: moonTexture },
        }),
        [noiseTexture, moonTexture, size]
    );

    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.uniforms.u_time.value = state.clock.getElapsedTime();
            const pixelMouseX = mouse.x * size.width;
            const pixelMouseY = mouse.y * size.height;
            materialRef.current.uniforms.u_mouse.value.set(pixelMouseX, pixelMouseY, 0, 0);
            materialRef.current.uniforms.u_resolution.value.set(size.width, size.height, 1.0);
        }
    });

    // Render the mesh only when shaders are loaded
    return (
        <>
            {vertexShader && fragmentShader && (
                <mesh {...props}>
                    <planeGeometry args={[2, 2]} />
                    <shaderMaterial
                        // Add a key to force re-creation when shaders are loaded
                        key={vertexShader + fragmentShader}
                        ref={materialRef}
                        uniforms={uniforms}
                        vertexShader={vertexShader}
                        fragmentShader={fragmentShader}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </>
    );
}