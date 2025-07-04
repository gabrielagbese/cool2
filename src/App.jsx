import './App.css'
import { useState } from 'react'
import LiquidGlass from 'liquid-glass-react'
import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa'
import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import SkyShaderMaterial from './SkyShaderMaterial';
import * as THREE from 'three';
import { OrbitControls, Sky } from '@react-three/drei';
import ShaderToyMaterial from 'three-shadertoy-material';
import SkyBackdropPlane from './SkyBackdropPlane';
import { ShadertoyReact } from 'shadertoy-react';
import { SkyPlane } from './SkyPlane';
import { Leva, useControls } from 'leva'; // <-- add Leva



// Green plane component with higher renderOrder and leva controls
function GreenPlane() {
	const ref = useRef();

	// Static values previously controlled by Leva
	const width = 5;
	const height = 5;
	const x = 0;
	const y = -1;
	const z = 0;
	const rotX = -90; // in degrees
	const rotY = 0;
	const rotZ = 0;

	useEffect(() => {
		if (ref.current) {
			ref.current.renderOrder = 1; // Higher than default (0)
		}
	}, []);

	return (
		<mesh
			ref={ref}
			rotation={[
				(rotX * Math.PI) / 180,
				(rotY * Math.PI) / 180,
				(rotZ * Math.PI) / 180,
			]}
			position={[x, y, z]}
		>
			<planeGeometry args={[width, height]} />
			<meshStandardMaterial color="green" />
		</mesh>
	);
}

function App() {
	const [activeNavButton, setActiveNavButton] = useState('home')
	const [activeSocialButton, setActiveSocialButton] = useState(null)


	const skyOptions = ['day', 'sunset', 'night', 'rain'];

	const [skySettingIndex, setSkySettingIndex] = useState(0);

	const currentSky = skyOptions[skySettingIndex];

	const cycleSky = () => {
		const nextIndex = (skySettingIndex + 1) % skyOptions.length;
		setSkySettingIndex(nextIndex);
	};

	useEffect(() => {
		console.log(`Sky changed to: ${currentSky}`);
	}, [currentSky]);

	const handleSocialClick = (name) => {
		setActiveSocialButton(name)
		setTimeout(() => {
			setActiveSocialButton(null)
		}, 200) // 200ms matches the transition duration
	}

	return (
		<div className="w-[95vw] md:max-w-[70vw]  lg:max-w-[800px] h-[90vh] lg:h-[90vh] rounded-xl   bg-gradient-to-b from-gray-300 to-gray-50"
			style={{
				boxShadow: `
      inset 0 -15px 0 0 #BFBFC3 ,  /* thick bottom border */
      0 10px 10px rgba(0, 0, 0, 0.15) /* large blurred bottom shadow */
    `,
			}}>

			<Leva collapsed={false} /> {/* Add Leva panel */}

			<div className='mx-auto w-custom h-custom rounded-xl p-2  bg-gradient-to-b from-gray-100 to-gray-200'>
				<button onClick={cycleSky}>{currentSky}</button>
				<div
					className="overflow-clip glass-gradient flex relative h-[89%] w-full rounded-lg bg-gray-100  border border-gray-300 "
					style={{ boxShadow: 'inset 0 12px 10px rgba(0, 0, 0, 0.4)' }}
				>
					<SkyBackdropPlane time={currentSky} />
					<button>sky</button>
					{/* R3F scene with green plane above SkyBackdropPlane */}
					<Canvas
						style={{ position: 'absolute', inset: 0 }} // removed pointerEvents: 'none'
						gl={{ alpha: true }}
						camera={{ position: [0, 1, 0], fov: 50 }}
					>
						<ambientLight intensity={0.7} />
						<directionalLight position={[10, 10, 5]} intensity={0.7} />
						{/* <GreenPlane />
						<OrbitControls /> */}
					</Canvas>

				</div>
				<div className='w-full h-[10%] flex justify-center rounded-lg items-center mt-2'>
					<div className='w-[100%] h-full flex justify-between items-center'>
						{/* Core buttons */}
						<div className='flex gap-1.25 h-full items-center w-full'>
							{['home', 'about', 'work'].map((btn) => (
								<button
									key={btn}
									onClick={() => setActiveNavButton(btn)}
									className={`h-[100%] flex-1 md:flex-none md:px-12 rounded-md capitalize transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2
            ${activeNavButton === btn
											? 'bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-30'
											: 'bg-gray-200 hover:bg-gray-200'
										}`}
								>
									<div className={`w-2 h-2 rounded-full transition-colors duration-200 light-gradient
        ${activeNavButton === btn ? 'bg-green-400' : 'bg-gray-700'}`}

									/>
									{btn}
								</button>
							))}
						</div>

						{/* Social media buttons */}
						<div className='hidden lg:flex gap-1.25 h-full items-center'>
							{[
								{ name: 'github', icon: <FaGithub size={20} /> },
								{ name: 'linkedin', icon: <FaLinkedin size={20} /> },
								{ name: 'twitter', icon: <FaTwitter size={20} /> }
							].map(({ name, icon }) => (
								<button
									key={name}
									onClick={() => handleSocialClick(name)}
									className={`h-[100%] px-7.5 rounded-md transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)]
            ${activeSocialButton === name
											? 'bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-70'
											: 'bg-gray-200 hover:bg-gray-200'
										}`}
								>
									{icon}
								</button>
							))}
						</div>
					</div>
				</div>

			</div>
		</div>
	)
}

export default App
