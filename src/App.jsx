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
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]}>
			<planeGeometry args={[1000, 1000]} />
			<meshStandardMaterial color="green" />
		</mesh>
	);
}


function App() {
	const [activeNavButton, setActiveNavButton] = useState('home')
	const [activeSocialButton, setActiveSocialButton] = useState(null)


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
