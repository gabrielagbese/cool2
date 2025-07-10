import './App.css';
import { useState, useRef, useEffect } from 'react';
import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import SkyBackdropPlane from './SkyBackdropPlane';
import { Leva } from 'leva';
import {
	Sun,
	CloudSun,
	Moon,
	CloudRain
} from 'lucide-react';

const skyEnvironmentPresets = {
	day: { preset: 'sunset', intensity: 1 },
	sunset: { preset: 'dawn', intensity: 0.15 },
	night: { preset: 'night', intensity: 0 },
	rain: { preset: 'warehouse', intensity: 0.1 },
};

function Table() {
	return (
		<group position={[0, -1.5, 2]} scale={[1.5, 1.5, 1.5]}>
			{/* Table top */}
			<mesh position={[0, 0, 0]}>
				<boxGeometry args={[4, 0.1, 1.5]} />
				<meshStandardMaterial color="#8B4513" />
			</mesh>

			{/* Table legs */}
			<mesh position={[-1.8, -0.4, -0.6]}>
				<boxGeometry args={[0.1, 0.8, 0.1]} />
				<meshStandardMaterial color="#654321" />
			</mesh>
			<mesh position={[1.8, -0.4, -0.6]}>
				<boxGeometry args={[0.1, 0.8, 0.1]} />
				<meshStandardMaterial color="#654321" />
			</mesh>
			<mesh position={[-1.8, -0.4, 0.6]}>
				<boxGeometry args={[0.1, 0.8, 0.1]} />
				<meshStandardMaterial color="#654321" />
			</mesh>
			<mesh position={[1.8, -0.4, 0.6]}>
				<boxGeometry args={[0.1, 0.8, 0.1]} />
				<meshStandardMaterial color="#654321" />
			</mesh>
		</group>
	);
}

function Room() {
	return (
		<group>
			{/* Floor */}
			<mesh position={[0, -2.5, 2]} rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[12, 8]} />
				<meshStandardMaterial color="#D2B48C" />
			</mesh>

			{/* Ceiling */}
			<mesh position={[0, 5.25, 2]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[12, 8]} />
				<meshStandardMaterial color="#F5F5DC" />
			</mesh>

			{/* Left wall */}
			<mesh position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]}>
				<planeGeometry args={[8, 6.5]} />
				<meshStandardMaterial color="#E6E6E6" />
			</mesh>

			{/* Right wall */}
			<mesh position={[6, 2, 2]} rotation={[0, -Math.PI / 2, 0]}>
				<planeGeometry args={[8, 6.5]} />
				<meshStandardMaterial color="#E6E6E6" />
			</mesh>
		</group>
	);
}

function WallWithWindow() {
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
	const [activeNavButton, setActiveNavButton] = useState('home');
	const [activeSocialButton, setActiveSocialButton] = useState(null);
	const [loading, setLoading] = useState(true);

	const skyOptions = ['day', 'sunset', 'night', 'rain'];
	const skyIcons = {
		day: <Sun size={20} />,
		sunset: <CloudSun size={20} />,
		night: <Moon size={20} />,
		rain: <CloudRain size={20} />
	};
	const skyButtonStyles = {
		day: 'bg-sky-200 hover:bg-sky-300 text-yellow-400',
		sunset: 'bg-orange-200 hover:bg-orange-300 text-orange-500',
		night: 'bg-gray-700 hover:bg-gray-800 text-blue-200',
		rain: 'bg-gray-300 hover:bg-gray-400 text-blue-700',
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
		const timer = setTimeout(() => setLoading(false), 3000);
		return () => clearTimeout(timer);
	}, []);

	const handleSocialClick = (name) => {
		setActiveSocialButton(name);
		setTimeout(() => {
			setActiveSocialButton(null);
		}, 200);
	};

	return (
		<div
			className="w-[95vw] md:max-w-[90vw] lg:max-w-[800px] h-[90vh] rounded-xl bg-gradient-to-b from-gray-300 to-gray-50"
			style={{
				boxShadow: `inset 0 -15px 0 0 #BFBFC3, 0 10px 10px rgba(0, 0, 0, 0.15)`,
			}}
		>
			<Leva collapsed={false} />
			<div className="mx-auto w-custom h-custom rounded-xl p-2 bg-gradient-to-b from-gray-100 to-gray-200">
				<div
					className="overflow-clip glass-gradient flex relative h-[81%] w-full rounded-lg bg-gray-100 border border-gray-300"
					style={{ boxShadow: "inset 0 12px 10px rgba(0, 0, 0, 0.4)" }}
				>
					{loading && (
						<div className="absolute inset-0 z-50 bg-white flex items-center justify-center rounded-lg transition-opacity duration-700">
							<div className="text-gray-600 text-lg font-semibold animate-pulse">
								Loading...
							</div>
						</div>
					)}

					<button onClick={cycleSky} aria-label="Change sky">
						{skyIcons[currentSky]}
					</button>

					<SkyBackdropPlane time={currentSky} />

					<CanvasWrapper sky={currentSky} />
				</div>

				<div className="w-full h-[6.5%] rounded mt-2 flex justify-between items-center">
					<div className="w-auto h-full bg-zinc-900 flex-1 rounded-lg mr-2 text-white flex items-center p-2">
						a
					</div>
					<button
						onClick={cycleSky}
						className={`h-[100%] aspect-square rounded-md transition-all duration-100 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex items-center justify-center ${skyButtonStyles[currentSky]} text-xs font-semibold shadow transition leading-none min-h-0 active:shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)]`}
						style={{ height: "2.75rem", minHeight: 0, lineHeight: "1rem" }}
						aria-label="Change sky"
					>
						{skyIcons[currentSky]}
					</button>
				</div>

				<div className="w-full h-[10%] flex flex-col lg:flex-row justify-center items-center gap-2 mt-2">
					<div className="flex items-center gap-2 w-full h-full">
						{["home", "about", "work"].map((btn) => (
							<button
								key={btn}
								onClick={() => setActiveNavButton(btn)}
								className={`h-full flex-1 rounded-md capitalize transition-all duration-200 border bg-gray-200 border-gray-300 cursor-pointer shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)] flex flex-col items-center justify-center text-lg font-semibold text-zinc-600 lg:px-12 lg:flex-none ${activeNavButton === btn
									? "bg-gray-200 shadow-[inset_0_4px_4px_rgba(0,0,0,0.3)] text-opacity-30"
									: "hover:bg-gray-200"
									}`}
							>
								{btn}
								<div
									className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 light-gradient ${activeNavButton === btn ? "bg-green-400" : "bg-gray-700"
										}`}
								/>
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
