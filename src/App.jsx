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
import { Leva, useControls } from 'leva';
import {
	Sun,
	CloudSun,
	Moon,
	CloudRain
} from 'lucide-react';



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

	const skyIcons = {
		day: <Sun size={20} />,
		sunset: <CloudSun size={20} />,
		night: <Moon size={20} />,
		rain: <CloudRain size={20} />
	};

	const skyButtonStyles = {
		day: 'bg-sky-200 hover:bg-sky-300 text-yellow-400',    // light blue bg, yellow sun
		sunset: 'bg-orange-200 hover:bg-orange-300 text-orange-500', // orange bg, orange icon
		night: 'bg-gray-700 hover:bg-gray-800 text-blue-200',   // dark bg, pale icon
		rain: 'bg-gray-300 hover:bg-gray-400 text-blue-700',       // blue bg, blue icon
	};

	const [skySettingIndex, setSkySettingIndex] = useState(() => {
		const saved = localStorage.getItem('skySettingIndex');
		return saved !== null ? parseInt(saved) : 0;
	});

	const currentSky = skyOptions[skySettingIndex];

	const cycleSky = () => {
		const nextIndex = (skySettingIndex + 1) % skyOptions.length;
		setSkySettingIndex(nextIndex);
		localStorage.setItem('skySettingIndex', nextIndex.toString());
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

			<Leva collapsed={false} />
			<div className='mx-auto w-custom h-custom rounded-xl p-2  bg-gradient-to-b from-gray-100 to-gray-200'>

				<div
					className="overflow-clip glass-gradient flex relative h-[81%] md:h-[81%] w-full rounded-lg bg-gray-100  border border-gray-300 "
					style={{ boxShadow: 'inset 0 12px 10px rgba(0, 0, 0, 0.4)' }}

				>
					<button onClick={cycleSky} aria-label="Change sky">
						{skyIcons[currentSky]}
					</button>
					<SkyBackdropPlane time={currentSky} />
					<button>sky</button>
					<Canvas
						style={{ position: 'absolute', inset: 0 }}
						gl={{ alpha: true }}
						camera={{ position: [0, 1, 0], fov: 50 }}
					>
						<ambientLight intensity={0.7} />
						<directionalLight position={[10, 10, 5]} intensity={0.7} />
						{/* <GreenPlane />
						<OrbitControls /> */}
					</Canvas>

				</div>
				<div className='w-full h-[6.5%] rounded  mt-2 flex justify-between items-center '>
					<div className='w-auto h-full bg-zinc-900 flex-1 rounded-lg mr-2 text-white flex items-center p-2'>a</div>
					<button
						onClick={cycleSky}
						className={`
							h-[100%] aspect-square rounded-md transition-all duration-100 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex items-center justify-center
							${skyButtonStyles[currentSky]}
							text-xs font-semibold shadow transition leading-none min-h-0
							active:shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)]
						`}
						style={{ height: '2.75rem', minHeight: 0, lineHeight: '1rem' }}
						aria-label="Change sky"
					>
						{skyIcons[currentSky]}
					</button>
				</div>
				<div className='w-full h-[10%] flex flex-col lg:flex-row justify-center items-center gap-2 mt-2'>

					{/* Core buttons */}
					<div className="flex items-center gap-2 w-full h-full">
						{['home', 'about', 'work'].map((btn) => (
							<button
								key={btn}
								onClick={() => setActiveNavButton(btn)}
								className={`
          h-full flex-1
          rounded-md capitalize transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer 
          shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)]
          flex items-center justify-center gap-2
          text-sm lg:px-12 lg:flex-none
          ${activeNavButton === btn
										? 'bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-30'
										: 'hover:bg-gray-200'
									}`}
							>
								<div className={`w-2 h-2 rounded-full transition-colors duration-200 light-gradient
          ${activeNavButton === btn ? 'bg-green-400' : 'bg-gray-700'}`}
								/>
								{btn}
							</button>
						))}
					</div>

					{/* Social media buttons (only show on large screens) */}
					<div className='hidden lg:flex gap-2 h-full items-center'>
						{[
							{ name: 'github', icon: <FaGithub size={20} /> },
							{ name: 'linkedin', icon: <FaLinkedin size={20} /> },
							{ name: 'twitter', icon: <FaTwitter size={20} /> }
						].map(({ name, icon }) => (
							<button
								key={name}
								onClick={() => handleSocialClick(name)}
								className={`
          h-full px-4 aspect-square rounded-md transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex items-center justify-center
          ${activeSocialButton === name
										? 'bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-70'
										: 'hover:bg-gray-200'
									}`}
							>
								{icon}
							</button>
						))}
					</div>
				</div>


			</div>
		</div>
	)
}

export default App
