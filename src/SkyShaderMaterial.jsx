import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import skyFragmentShader from './stilltravelling_sky_shader.glsl?raw';

export default function SkyShaderMaterial() {
    const meshRef = useRef();
    const { size } = useThree();

    useFrame(({ clock, mouse }) => {
        if (!meshRef.current) return;
        meshRef.current.material.uniforms.iTime.value = clock.getElapsedTime();
        meshRef.current.material.uniforms.iResolution.value.set(size.width, size.height, 1);
        meshRef.current.material.uniforms.iMouse.value.set(mouse.x, mouse.y);
    });

    return (
        <mesh ref={meshRef} scale={1000}>
            <sphereGeometry args={[1, 64, 64]} />
            <shaderMaterial
                side={THREE.BackSide}
                fragmentShader={skyFragmentShader}
                uniforms={{
                    iTime: { value: 0 },
                    iResolution: { value: new THREE.Vector3() },
                    iMouse: { value: new THREE.Vector2() },
                    iChannel0: { value: new THREE.Texture() }, // optional cloud noise, leave empty for now
                }}
            />
        </mesh>
    );
}
