// --- Combined Shader: Atmospheric Rain + Rain on Glass Effect ---
// Background Shader: "Yet Another Cloud" by S.Guillitte, modified for a rainy day.
// Foreground Shader: "Heartfelt" by Martijn Steinrucken, modified to act as an overlay.
// Combined and parameterized by an AI assistant.

// =================================================================================
// USER CONTROLS (Rain on Glass Effect)
// =================================================================================
#define RAIN_AMOUNT          0.9    // (0.0 to 1.0) Controls the amount of rain streaks and drops on the glass.
#define DROP_SIZE           0.2   // (0.5 to 2.0+) Controls the size of the raindrops and their trails.
#define FOG_DENSITY          1.0    // (0.0 to 1.0+) Controls the BLURRINESS of the background behind the fog.
#define FOG_TRANSPARENCY     0.8    // (0.0 to 1.0) Controls how see-through the fog is. 0.0 is opaque, 1.0 is fully transparent.
#define FOG_COLOR            vec3(0.15, 0.16, 0.18) // The color of the fog on the glass.
#define LIGHTNING_INTENSITY  1.0    // (0.0 to 2.0+) How bright the lightning flashes are. Set to 0.0 to disable.

// =================================================================================
// BACKGROUND CONTROLS (Atmospheric Scene)
// =================================================================================
#define ATMOSPHERE_TINT      vec3(1.1, 1.2, 1.5) // (RGB) Tweak the overall color of the sky. >1.0 boosts a color, <1.0 reduces it.
#define SUN_ELEVATION        0.2    // Lower sun for more diffuse, ambient lighting.
#define SUN_AZIMUTH          0.0    // Sun horizontal position (-1.0 is left, 1.0 is right, 0.0 is center)
#define AURORA_INTENSITY     0.0    // No aurora on a cloudy day.
#define CAMERA_PITCH         0.4   // Lower the camera pitch for a more grounded, enclosed feeling.
#define CLOUD_SHADOW_STRENGTH 2.0   // Drastically reduce shadow strength for very soft, diffuse lighting.

// =================================================================================
// GLOBAL DEFINES (Advanced)
// =================================================================================
#define t iTime // Global time for animations
#define ORIG_CLOUD 0
#define ENABLE_RAIN 0 // IMPORTANT: Disabled to prevent double screen-space rain effects.
#define SIMPLE_SUN 0
#define NICE_HACK_SUN 0 // Disable the distinct sun disk to hide it behind the thick clouds.
#define SOFT_SUN 1
#define cloudy  0.6 // Increased cloud cover for an overcast sky.
#define haze  0.05 * (cloudy*20.) // Increased haze for a washed-out, foggy look.
#define rainmulti 25.0 // Makes clouds much thicker and enhances the rain effect.
#define rainy (10.0 -rainmulti)
#define fov tan(radians(60.0))
#define cameraheight 5e1 //50.
#define mincloudheight 5e3 //5e3
#define maxcloudheight 8e3 //8e3
#define xaxiscloud t*2e1
#define yaxiscloud 0.
#define zaxiscloud t*2e2
#define cloudnoise 2e-4
#define CHOPPINESS 0.08
#define S(a, b, t) smoothstep(a, b, t)
#define USE_POST_PROCESSING // Enables lightning and vignette

//Performance
const int steps = 16;
const int stepss = 16;
//Environment
const float R0 = 6360e3;
const float Ra = 6380e3;
const float I = 8.;
const float SI = 1.;
const float g = 0.45;
const float g2 = g * g;
const float ts= (cameraheight / 2.5e5);
const float s = .999;
#if SOFT_SUN
const float s2 = s;
#else
const float s2 = s * s;
#endif
const float Hr = 8e3;
const float Hm = 1.2e2;
vec3 bM = vec3(40e-6);
vec3 bR = vec3(5.8e-6, 13.5e-6, 33.1e-6);
vec3 C = vec3(0., -R0, 0.);
vec3 Ds = normalize(vec3(0., 0., -1.));
float cloudyhigh = 0.05;
float cloudnear = 1.0;
float cloudfar = 70e3;


// =================================================================================
// HELPER FUNCTIONS
// =================================================================================

// --- Noise & Math Functions (from both shaders) ---
vec3 N13(float p) {
   vec3 p3 = fract(vec3(p) * vec3(.1031,.11369,.13787));
   p3 += dot(p3, p3.yzx + 19.19);
   return fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x));
}

float N(float t) {
    return fract(sin(t*12345.564)*7658.76);
}

float Saw(float b, float t) {
	return S(0., b, t)*S(1., b, t);
}

mat2 mm2(in float a){
    float c = cos(a);
    float s = sin(a);
    return mat2(c,s,-s,c);
}

mat2 m2 = mat2(0.95534, 0.29552, -0.29552, 0.95534);

float tri(in float x){
    return clamp(abs(fract(x)-.5),0.01,0.49);
}

vec2 tri2(in vec2 p){
    return vec2(tri(p.x)+tri(p.y),tri(p.y+tri(p.x)));
}

// by iq
float Noise( in vec3 x )
{
    vec3 p = floor(x);
    vec3 f = fract(x);
	f = f*f*(3.0-2.0*f);

	vec2 uv = (p.xy+vec2(37.0,17.0)*p.z) + f.xy;
	vec2 rg = texture2D( iChannel0, (uv+ 0.5)/256.0, -100.0).yx;
	return mix( rg.x, rg.y, f.z );
}

vec3 hash33(vec3 p)
{
    p = fract(p * vec3(443.8975,397.2973, 491.1871));
    p += dot(p.zxy, p.yxz+19.27);
    return fract(vec3(p.x * p.y, p.z*p.x, p.y*p.z));
}


// --- Raindrop Simulation Functions (from Rain on Glass shader) ---

vec2 DropLayer2(vec2 uv, float t) {
    vec2 UV = uv;
    uv.y += t*0.75;
    vec2 a = vec2(6., 1.);
    vec2 grid = a*2.;
    vec2 id = floor(uv*grid);
    float colShift = N(id.x); 
    uv.y += colShift;
    id = floor(uv*grid);
    vec3 n = N13(id.x*35.2+id.y*2376.1);
    vec2 st = fract(uv*grid)-vec2(.5, 0);
    float x = n.x-.5;
    float y = UV.y*20.;
    float wiggle = sin(y+sin(y));
    x += wiggle*(.5-abs(x))*(n.z-.5);
    x *= .7;
    float ti = fract(t+n.z);
    y = (Saw(.85, ti)-.5)*.9+.5;
    vec2 p = vec2(x, y);
    float d = length((st-p)*a.yx);
    
    float mainDrop = S(.4 * DROP_SIZE, .0, d);
    
    float r = sqrt(S(1., y, st.y));
    float cd = abs(st.x-x);
    
    // --- THIS IS THE CORRECTED LINE ---
    // The trail width is now also multiplied by DROP_SIZE to match the visible drop.
    float trail = S(.23*r * DROP_SIZE, .15*r*r * DROP_SIZE, cd);
    
    float trailFront = S(-.02, .02, st.y-y);
    trail *= trailFront*r*r;
    y = UV.y;
    float trail2 = S(.2*r, .0, cd);
    float droplets = max(0., (sin(y*(1.-y)*120.)-st.y))*trail2*trailFront*n.z;
    y = fract(y*10.)+(st.y-.5);
    float dd = length(st-vec2(x, y));
    
    droplets = S(.3 * DROP_SIZE, 0., dd);
    float m = mainDrop+droplets*r*trailFront;
    
    return vec2(m, trail);
}

float StaticDrops(vec2 uv, float t) {
	uv *= 40.;
    vec2 id = floor(uv);
    uv = fract(uv)-.5;
    vec3 n = N13(id.x*107.45+id.y*3543.654);
    vec2 p = (n.xy-.5)*.7;
    float d = length(uv-p);
    float fade = Saw(.025, fract(t+n.z));
    
    float c = S(.3 * DROP_SIZE, 0., d)*fract(n.z*10.)*fade;
    
    return c;
}

vec2 Drops(vec2 uv, float t, float l0, float l1, float l2) {
    float s = StaticDrops(uv, t)*l0; 
    vec2 m1 = DropLayer2(uv, t)*l1;
    vec2 m2 = DropLayer2(uv*1.85, t)*l2;
    float c = s+m1.x+m2.x;
    c = S(.3, 1., c);
    return vec2(c, max(m1.y*l0, m2.y*l1));
}


// --- Atmospheric Rendering Functions (from Background shader) ---

float triNoise2d(in vec2 p, float spd)
{
    float z=1.8;
    float z2=2.5;
	float rz = 0.;
    p *= mm2(p.x*0.06);
    vec2 bp = p;
	for (float i=0.; i<5.; i++ )
	{
        vec2 dg = tri2(bp*1.85)*.75;
        dg *= mm2(t*spd);
        p -= dg/z2;
        bp *= 1.3;
        z2 *= 1.45;
        z *= .42;
		p *= 1.21 + (rz-1.0)*.02;
        rz += tri(p.x+tri(p.y))*z;
        p*= -m2;
	}
    return clamp(1./pow(rz*29., 1.3),0.,.55);
}

float hash21(in vec2 n){ return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453); }

vec4 aurora(vec3 ro, vec3 rd)
{
    vec4 col = vec4(0);
    vec4 avgCol = vec4(0);
    ro *= 1e-5;
    float mt = 10.;
    for(float i=0.;i<5.;i++)
    {
        float of = 0.006*hash21(gl_FragCoord.xy)*smoothstep(0.,15., i*mt);
        float pt = ((.8+pow((i*mt),1.2)*.001)-rd.y)/(rd.y*2.+0.4);
        pt -= of;
    	vec3 bpos = (ro) + pt*rd;
        vec2 p = bpos.zx;
        float rzt = triNoise2d(p, 0.1);
        vec4 col2 = vec4(0,0,0, rzt);
        col2.rgb = (sin(1.-vec3(2.15,-.5, 1.2)+(i*mt)*0.053)*(0.5*mt))*rzt;
        avgCol =  mix(avgCol, col2, .5);
        col += avgCol*exp2((-i*mt)*0.04 - 2.5)*smoothstep(0.,5., i*mt);
    }
    col *= (clamp(rd.y*15.+.4,0.,1.2));
    return col*2.8;
}

float fnoise( vec3 p, in float time )
{
	p *= .25;
    float f;
	f = 0.5000 * Noise(p); p = p * 3.02; p.y -= time*.1;
	f += 0.2500 * Noise(p); p = p * 3.03; p.y += time*.06;
	f += 0.1250 * Noise(p); p = p * 3.01;
	f += 0.0625   * Noise(p); p =  p * 3.03;
	f += 0.03125  * Noise(p); p =  p * 3.02;
	f += 0.015625 * Noise(p);
    return f;
}

float cloud(vec3 p, in float time ) {
	float cld = fnoise(p*cloudnoise,time) + cloudy*0.1 ;
	cld = smoothstep(.4+.04, .6+.04, cld);
	cld *= cld * (5.0*rainmulti);
	return cld+haze;
}

void densities(in vec3 pos, out float rayleigh, out float mie) {
	float h = length(pos - C) - R0;
	rayleigh =  exp(-h/Hr);
	vec3 d = pos;
    d.y = 0.0;
    float dist = length(d);
	float cld = 0.;
	if (mincloudheight < h && h < maxcloudheight) {
        cld = cloud(pos+vec3(xaxiscloud,yaxiscloud, zaxiscloud),t)*cloudy;
		cld *= sin(3.1415*(h-mincloudheight)/mincloudheight) * cloudy;
	}
    if (dist>cloudfar) {
        float factor = clamp(1.0-((dist - cloudfar)/(cloudfar-cloudnear)),0.0,1.0);
        cld *= factor;
    }
	mie = exp(-h/Hm) + cld + haze;
}

float escape(in vec3 p, in vec3 d, in float R) {
	vec3 v = p - C;
	float b = dot(v, d);
	float c = dot(v, v) - R*R;
	float det2 = b * b - c;
	if (det2 < 0.) return -1.;
	float det = sqrt(det2);
	float t1 = -b - det, t2 = -b + det;
	return (t1 >= 0.) ? t1 : t2;
}

void scatter(vec3 o, vec3 d, out vec3 col, out vec3 scat, in float time) {
	float L = escape(o, d, Ra);
	float mu = dot(d, Ds);
	float opmu2 = 1. + mu*mu;
	float phaseR = .0596831 * opmu2;
	float phaseM = .1193662 * (1. - g2) * opmu2 / ((2. + g2) * pow(1. + g2 - 2.*g*mu, 1.5));
    float phaseS = .1193662 * (1. - s2) * opmu2 / ((2. + s2) * pow(1. + s2 - 2.*s*mu, 1.5));
	float depthR = 0., depthM = 0.;
	vec3 R = vec3(0.), M = vec3(0.);
	float dl = L / float(steps);
	for (int i = 0; i < steps; ++i) {
		float l = float(i) * dl;
		vec3 p = (o + d * l);
		float dR, dM;
		densities(p, dR, dM);
		dR *= dl; dM *= dl;
		depthR += dR;
		depthM += dM;
		float Ls = escape(p, Ds, Ra);
		if (Ls > 0.) {
			float dls = Ls / float(stepss);
			float depthRs = 0., depthMs = 0.;
			for (int j = 0; j < stepss; ++j) {
				float ls = float(j) * dls;
				vec3 ps = ( p + Ds * ls );
				float dRs, dMs;
				densities(ps, dRs, dMs);
				depthRs += dRs * dls;
				depthMs += dMs * dls;
			}
			vec3 A = exp(-(bR * (depthRs + depthR) + bM * (depthMs + depthM)));
			R += (A * dR);
			M += A * dM ;
		}
	}
    col = (I) *(M * bM * (phaseM ));
    #if NICE_HACK_SUN
    col += (SI) *(M * bM *phaseS);
    #endif
    col += (I) *(R * bR * phaseR);
    scat = 0.1 *(bM*depthM);
}

vec3 sunTransmittance(vec3 p) {
    float Ls = escape(p, Ds, Ra);
    if (Ls <= 0.) return vec3(0.0);
    float depthRs = 0., depthMs = 0.;
    float dls = Ls / float(stepss);
    for (int j = 0; j < stepss; ++j) {
        float ls = float(j) * dls;
        vec3 ps = (p + Ds * ls);
        float dRs, dMs;
        densities(ps, dRs, dMs);
        depthRs += dRs * dls;
        depthMs += dMs * dls;
    }
    return exp(-(bR * depthRs + bM * (depthMs * CLOUD_SHADOW_STRENGTH)));
}

void atmosphere(vec3 o, vec3 d, float L, out vec3 inscatter, out vec3 transmittance) {
	float mu = dot(d, Ds);
	float opmu2 = 1. + mu*mu;
	float phaseR = .0596831 * opmu2;
	float phaseM = .1193662 * (1. - g2) * opmu2 / ((2. + g2) * pow(1. + g2 - 2.*g*mu, 1.5));
    float phaseS = .1193662 * (1. - s2) * opmu2 / ((2. + s2) * pow(1. + s2 - 2.*s*mu, 1.5));
	float depthR = 0., depthM = 0.;
	vec3 R = vec3(0.), M = vec3(0.);
	float dl = L / float(steps);
	for (int i = 0; i < steps; ++i) {
		float l = float(i) * dl;
		vec3 p = (o + d * l);
		float dR, dM;
		densities(p, dR, dM);
		dR *= dl; dM *= dl;
		depthR += dR;
		depthM += dM;
		float Ls = escape(p, Ds, Ra);
		if (Ls > 0.) {
			float dls = Ls / float(stepss);
			float depthRs = 0., depthMs = 0.;
			for (int j = 0; j < stepss; ++j) {
				float ls = float(j) * dls;
				vec3 ps = ( p + Ds * ls );
				float dRs, dMs;
				densities(ps, dRs, dMs);
				depthRs += dRs * dls;
				depthMs += dMs * dls;
			}
			vec3 A = exp(-(bR * (depthRs + depthR) + bM * (depthMs + depthM)));
			R += (A * dR);
			M += A * dM ;
		}
	}
    inscatter = (I) *(M * bM * (phaseM ));
    #if NICE_HACK_SUN
    inscatter += (SI) *(M * bM *phaseS);
    #endif
    inscatter += (I) *(R * bR * phaseR);
    transmittance = exp(-(bR * depthR + bM * depthM));
}

vec3 stars(in vec3 p)
{
    vec3 c = vec3(0.);
    float res = iResolution.x*2.5;
	for (float i=0.;i<4.;i++)
    {
        vec3 q = fract(p*(.15*res))-0.5;
        vec3 id = floor(p*(.15*res));
        vec2 rn = hash33(id).xy;
        float c2 = 1.-smoothstep(0.,.6,length(q));
        c2 *= step(rn.x,.0005+i*i*0.001);
        c += c2*(mix(vec3(1.0,0.49,0.1),vec3(0.75,0.9,1.),rn.y)*0.1+0.9);
        p *= 1.3;
    }
    return c*c*.8;
}

// =================================================================================
// BACKGROUND RENDERER (Generates the sky/ground scene)
// =================================================================================
vec3 renderBackground( in vec2 fragCoord ) {
	float AR = iResolution.x/iResolution.y;
    vec2 uv = fragCoord.xy / iResolution.xy * 2.0 - 1.0;
    uv.x *= AR;

	Ds = normalize(vec3(SUN_AZIMUTH, SUN_ELEVATION, (fov/-2.0)));

	vec3 O = vec3(0., cameraheight, 0.);
	vec3 D = normalize(vec3(uv.x, uv.y + CAMERA_PITCH, -(fov)));

	vec3 color = vec3(0.);

    float day_factor = smoothstep(-0.05, 0.15, SUN_ELEVATION);
    float staratt = 1.0 - day_factor;
    float scatatt = 1.0 - day_factor;

	if (D.y < -ts) {
        // --- GROUND PLANE ---
        float L = -O.y / D.y;
        vec3 p = O + D * L;
        vec3 directLight = I * sunTransmittance(p);
        vec3 ambientLight = vec3(0.7, 0.7, 0.7) * (day_factor * 0.8 + 0.2);
		vec3 groundAlbedo = vec3(0.02, 0.04, 0.02);
        vec3 groundRadiance = groundAlbedo * (directLight + ambientLight);
        vec3 atm_inscatter, atm_transmittance;
        atmosphere(O, D, L, atm_inscatter, atm_transmittance);
        color = atm_inscatter + groundRadiance * atm_transmittance;
	}
    else {
        // --- SKY ---
        vec3 sky_color = vec3(0.);
        vec3 scat = vec3(0.);
        scatter(O, D, sky_color, scat, t);
        vec3 star = stars(D);
        vec4 aur = vec4(0.);
        if (day_factor < 0.8) {
            float fade = smoothstep(0.,0.01,abs(D.y))*0.5+0.9;
            aur = aurora(O, D) * fade;
        }
        color = sky_color;
        color += scat * scatatt;
        color += star * staratt;
        color += aur.rgb * scatatt * AURORA_INTENSITY;
    }
    
    // Apply artistic tint to the final atmospheric color
    color *= ATMOSPHERE_TINT;
    
	return color;
}


// =================================================================================
// MAIN IMAGE FUNCTION (Applies glass/rain effect and post-processing)
// =================================================================================
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
	vec2 uv = (fragCoord.xy-.5*iResolution.xy) / iResolution.y;
    vec2 UV = fragCoord.xy/iResolution.xy;
    float T = iTime;
    
    float rainAmount = clamp(RAIN_AMOUNT, 0.0, 1.0);
    float time = T * 0.2; // time for drops
    
    // Blur/fog settings based on user controls
    float maxBlur = (2.0 + 4.0 * FOG_DENSITY);
    float minBlur = (1.0 + 1.0 * FOG_DENSITY);
    
    // Control the density of different drop layers
    float staticDrops = S(-.5, 1., rainAmount)*2.;
    float layer1 = S(.25, .75, rainAmount);
    float layer2 = S(.0, .5, rainAmount);
    
    // Calculate the raindrop values (main drop, trails)
    vec2 c = Drops(uv, time, staticDrops, layer1, layer2);
    
    // Calculate normals for distortion
    vec2 e = vec2(.001, 0.);
    float cx = Drops(uv+e, time, staticDrops, layer1, layer2).x;
    float cy = Drops(uv+e.yx, time, staticDrops, layer1, layer2).x;
    vec2 n = vec2(cx-c.x, cy-c.x);

    // --- Core Combination Logic ---
    
    // 1. Render the background, distorted by the raindrop normals.
    vec3 background_col = renderBackground( (UV+n) * iResolution.xy );
    
    // 2. Calculate 'focus' which simulates blur.
    // Trails (c.y) and drops (c.x) make the glass clearer (less blurry).
    float focus = mix(maxBlur-c.y, minBlur, S(.1, .2, c.x));
    
    // 3. Simulate fog by mixing the rendered background with a fog color.
    float fog_amount_raw = S(minBlur, maxBlur, focus);
    float fog_amount = fog_amount_raw * (1.0 - clamp(FOG_TRANSPARENCY, 0.0, 1.0));
    
    vec3 col = mix(background_col, FOG_COLOR, fog_amount);

    #ifdef USE_POST_PROCESSING
    float post_t = (T+3.)*.5;
    float colFade = sin(post_t*.2)*.5+.5;
    col *= mix(vec3(1.), vec3(.8, .9, 1.3), colFade); // Subtle color shift
    
    float lightning = sin(post_t*sin(post_t*10.));
    lightning *= pow(max(0., sin(post_t+sin(post_t))), 10.);
    col *= 1.0 + (lightning * LIGHTNING_INTENSITY); // Composite lightning
    
    col *= 1.0-dot(UV-=.5, UV); // Vignette						
    #endif
    
    // Final gamma correction applied to the final composite color
    fragColor = vec4(pow(col, vec3(1.0/2.2)), 1.0);
}