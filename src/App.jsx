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



function GroundPlane() {
	return (
		<group position={[0, -0.75, 0]}>
			<mesh position={[0, 4.75, 0]}>
				<boxGeometry args={[10, 1.5, 0.2]} />
				<meshStandardMaterial color="#e0e0e0" />
			</mesh>
			<mesh position={[0, -1.5, 0]}>
				<boxGeometry args={[10, 1.5, 0.2]} />
				<meshStandardMaterial color="#e0e0e0" />
			</mesh>
			<mesh position={[-4.5, 1, 0]}>
				<boxGeometry args={[3, 6, 0.2]} />
				<meshStandardMaterial color="#e0e0e0" />
			</mesh>
			<mesh position={[4.5, 1, 0]}>
				<boxGeometry args={[3, 6, 0.2]} />
				<meshStandardMaterial color="#e0e0e0" />
			</mesh>
			<group>
				<mesh position={[0, -0.75, 0.05]}>
					<boxGeometry args={[6, 0.1, 0.3]} />
					<meshStandardMaterial color="#d0d0d0" />
				</mesh>
				<mesh position={[0, 4, 0.05]}>
					<boxGeometry args={[6, 0.1, 0.3]} />
					<meshStandardMaterial color="#d0d0d0" />
				</mesh>
				<mesh position={[-3, 1.625, 0.05]}>
					<boxGeometry args={[0.1, 4.85, 0.3]} />
					<meshStandardMaterial color="#d0d0d0" />
				</mesh>
				<mesh position={[3, 1.625, 0.05]}>
					<boxGeometry args={[0.1, 4.85, 0.3]} />
					<meshStandardMaterial color="#d0d0d0" />
				</mesh>
				<mesh position={[0, 2.625, 0.1]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.03, 0.03, 5.7, 8]} />
					<meshStandardMaterial color="#b0b0b0" />
				</mesh>
				<mesh position={[0, 0.625, 0.1]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.03, 0.03, 5.7, 8]} />
					<meshStandardMaterial color="#b0b0b0" />
				</mesh>
				<mesh position={[-1.125, 1.62, 0.1]}>
					<cylinderGeometry args={[0.03, 0.03, 4.5, 8]} />
					<meshStandardMaterial color="#b0b0b0" />
				</mesh>
				<mesh position={[1.125, 1.62, 0.1]}>
					<cylinderGeometry args={[0.03, 0.03, 4.5, 8]} />
					<meshStandardMaterial color="#b0b0b0" />
				</mesh>
			</group>
		</group>
	);
}

// Preload component to load all environments invisibly
function EnvironmentPreloader() {
	return (
		<>
			<Environment preset="sunset" background={false} visible={false} />
			<Environment preset="dawn" background={false} visible={false} />
			<Environment preset="night" background={false} visible={false} />
			<Environment preset="warehouse" background={false} visible={false} />
		</>
	);
}

function Scene({ sky }) {
	const currentSkySettings = skyEnvironmentPresets[sky];

	return (
		<>
			<ambientLight intensity={0.5} />

			<EnvironmentPreloader />

			<Environment
				preset={currentSkySettings.preset}
				background={false}
				environmentIntensity={currentSkySettings.intensity}
			/>

			<directionalLight position={[10, 10, 5]} intensity={0.7} />
			<directionalLight position={[0, 2, -5]} intensity={0.5} />
			<OrbitControls target={[0, 0.5, 0]} enablePan enableZoom enableRotate />
			<Room />
			<WallWithWindow />
			<Table />
		</>
	);
}

function CanvasWrapper({ sky }) {
	return (
		<Canvas
			style={{ position: "absolute", inset: 0 }}
			gl={{ alpha: true }}
			camera={{ position: [0, 0.5, 6], fov: 53 }}
		>
			<Scene sky={sky} />
		</Canvas>
	);
}

function App() {
	const [activeNavButton, setActiveNavButton] = useState('home')
	const [activeSocialButton, setActiveSocialButton] = useState(null)


	const handleSocialClick = (name) => {
		setActiveSocialButton(name);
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

			<div className='mx-auto w-custom h-custom rounded-xl p-2  bg-gradient-to-b from-gray-100 to-gray-200'>
				<div
					className="overflow-clip glass-gradient flex relative h-[89%] w-full rounded-lg bg-gray-100  border border-gray-300 "
					style={{ boxShadow: 'inset 0 12px 10px rgba(0, 0, 0, 0.4)' }}
				>
					<SkyBackdropPlane />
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

						<div className="hidden lg:flex gap-2 h-full items-center">
							{[
								{ name: "github", icon: <FaGithub size={20} /> },
								{ name: "linkedin", icon: <FaLinkedin size={20} /> },
								{ name: "twitter", icon: <FaTwitter size={20} /> },
							].map(({ name, icon }) => (
								<button
									key={name}
									onClick={() => handleSocialClick(name)}
									className={`h-full px-4 aspect-square rounded-md transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex items-center justify-center ${activeSocialButton === name
										? "bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-70"
										: "hover:bg-gray-200"
										}`}
								>
									{icon}
								</button>
							))}
						</div>
					</div>
				</div>
			</div>
			);
}

			export default App;
