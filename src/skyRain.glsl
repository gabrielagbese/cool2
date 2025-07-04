// MODIFICATION START: Tweaked for a dim, overcast, rainy day.
#define SUN_ELEVATION         0.2    // Lower sun for more diffuse, ambient lighting.
#define SUN_AZIMUTH           0.0    // Sun horizontal position (-1.0 is left, 1.0 is right, 0.0 is center)
#define AURORA_INTENSITY      0.0    // No aurora on a cloudy day.
#define CAMERA_PITCH          0.15   // Lower the camera pitch for a more grounded, enclosed feeling.
#define CLOUD_SHADOW_STRENGTH 2.0    // Drastically reduce shadow strength for very soft, diffuse lighting.
// MODIFICATION END

#define ORIG_CLOUD 0
#define ENABLE_RAIN 1 //enable rain drops on screen
#define SIMPLE_SUN 0
#define NICE_HACK_SUN 0 // Disable the distinct sun disk to hide it behind the thick clouds.
#define SOFT_SUN 1
#define cloudy  0.6 // Increased cloud cover for an overcast sky.
#define haze  0.05 * (cloudy*20.) // Increased haze for a washed-out, foggy look.
#define rainmulti 25.0 // Makes clouds much thicker and enhances the rain effect.
#define rainy (10.0 -rainmulti)
#define t iTime
#define fov tan(radians(60.0))
#define S(x, y, z) smoothstep(x, y, z)
#define cameraheight 5e1 //50.
#define mincloudheight 5e3 //5e3
#define maxcloudheight 8e3 //8e3
#define xaxiscloud t*2e1 //t*5e2 +t left -t right *speed
#define yaxiscloud 0. //0.
#define zaxiscloud t*2e2 //t*6e2 +t away from horizon -t towards horizon *speed
#define cloudnoise 2e-4 //2e-4

#define CHOPPINESS 0.08

//#define cloud2



//Performance
const int steps = 16; //16 is fast, 128 or 256 is extreme high
const int stepss = 16; //16 is fast, 16 or 32 is high

//Environment
const float R0 = 6360e3; //planet radius //6360e3 actual 6371km
const float Ra = 6380e3; //atmosphere radius //6380e3 troposphere 8 to 14.5km
const float I = 8.; // Reduced sun light power for a dimmer day.
const float SI = 1.; // Reduced sun intensity, though less important with NICE_HACK_SUN off.
const float g = 0.45; //light concentration .76 //.45 //.6  .45 is normaL
const float g2 = g * g;

const float ts= (cameraheight / 2.5e5);

const float s = .999; //light concentration for sun
#if SOFT_SUN
const float s2 = s;
#else
const float s2 = s * s;
#endif
const float Hr = 8e3; //Rayleigh scattering top //8e3
const float Hm = 1.2e2; //Mie scattering top //1.3e3

vec3 bM = vec3(40e-6); // Increased Mie scattering to make clouds look thicker and whiter.
vec3 bR = vec3(5.8e-6, 13.5e-6, 33.1e-6); //normal earth
vec3 C = vec3(0., -R0, 0.); //planet center
vec3 Ds = normalize(vec3(0., 0., -1.)); //sun direction?

float cloudyhigh = 0.05; //if cloud2 defined

#if ORIG_CLOUD
float cloudnear = 1.0; //9e3 12e3  //do not render too close clouds on the zenith
float cloudfar = 1e3; //15e3 17e3
#else
float cloudnear = 1.0; //15e3 17e3
float cloudfar = 70e3; //160e3  //do not render too close clouds on the horizon 160km should be max for cumulus
#endif




//AURORA STUFF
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

//END AURORA STUFF

// by iq
float Noise( in vec3 x )
{
    vec3 p = floor(x);
    vec3 f = fract(x);
	f = f*f*(3.0-2.0*f);

	vec2 uv = (p.xy+vec2(37.0,17.0)*p.z) + f.xy;
	vec2 rg = texture( iChannel0, (uv+ 0.5)/256.0, -100.0).yx;
	return mix( rg.x, rg.y, f.z );
}

float fnoise( vec3 p, in float t )
{
	p *= .25;
    float f;
	f = 0.5000 * Noise(p); p = p * 3.02; p.y -= t*.1;
	f += 0.2500 * Noise(p); p = p * 3.03; p.y += t*.06;
	f += 0.1250 * Noise(p); p = p * 3.01;
	f += 0.0625   * Noise(p); p =  p * 3.03;
	f += 0.03125  * Noise(p); p =  p * 3.02;
	f += 0.015625 * Noise(p);
    return f;
}

float cloud(vec3 p, in float t ) {
	float cld = fnoise(p*cloudnoise,t) + cloudy*0.1 ;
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
	#ifdef cloud2
        float cld2 = 0.;
        if (12e3 < h && h < 15.5e3) {
            cld2 = fnoise(pos*3e-4,t)*cloud(pos*32.0+vec3(27612.3, 0.,-t*15e3), t);
            cld2 *= sin(3.1413*(h-12e3)/12e3) * cloudyhigh;
            cld2 = clamp(cld2,0.0,1.0);
        }

    #endif

    #if ORIG_CLOUD
    if (dist<cloudfar) {
        float factor = clamp(1.0-((cloudfar - dist)/(cloudfar-cloudnear)),0.0,1.0);
        cld *= factor;
    }
    #else

    if (dist>cloudfar) {
        float factor = clamp(1.0-((dist - cloudfar)/(cloudfar-cloudnear)),0.0,1.0);
        cld *= factor;
    }
    #endif

	mie = exp(-h/Hm) + cld + haze;
	#ifdef cloud2
		mie += cld2;
	#endif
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

// Original scatter function for rendering the sky
void scatter(vec3 o, vec3 d, out vec3 col, out vec3 scat, in float t) {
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

//--- NEW FUNCTIONS FOR GROUND PLANE ---

// Calculates how much sunlight reaches a specific point in the world.
// It marches a ray from the point towards the sun and accumulates atmospheric
// density (including clouds), which attenuates the light. This creates shadows.
vec3 sunTransmittance(vec3 p) {
    float Ls = escape(p, Ds, Ra); // Distance from point p to edge of atmosphere along sun direction
    if (Ls <= 0.) return vec3(0.0); // Point is in planet's shadow, no direct light

    float depthRs = 0., depthMs = 0.;
    float dls = Ls / float(stepss);
    for (int j = 0; j < stepss; ++j) {
        float ls = float(j) * dls;
        vec3 ps = (p + Ds * ls);
        float dRs, dMs;
        densities(ps, dRs, dMs); // Get air and cloud density at this point
        depthRs += dRs * dls;
        depthMs += dMs * dls;
    }
    // Return the transmittance factor.
    // We multiply the Mie/cloud optical depth (depthMs) by our strength control.
    // A larger depth value leads to a smaller exp() result, thus stronger attenuation (darker shadow).
    return exp(-(bR * depthRs + bM * (depthMs * CLOUD_SHADOW_STRENGTH)));
}


// Calculates atmospheric effects (in-scattering and transmittance) for a ray of a specific length.
// This is used for the view ray from the camera to the ground.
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
			// March a secondary ray to the sun to see how much light reaches this point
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
			// A is the total attenuation: (sun -> point p) and (point p -> camera)
			vec3 A = exp(-(bR * (depthRs + depthR) + bM * (depthMs + depthM)));
			R += (A * dR);
			M += A * dM ;
		}
	}
    // Calculate the total light scattered into the camera's view (haze)
    inscatter = (I) *(M * bM * (phaseM ));
    #if NICE_HACK_SUN
    inscatter += (SI) *(M * bM *phaseS);
    #endif
    inscatter += (I) *(R * bR * phaseR);

    // Calculate the total transmittance from the ground point to the camera
    transmittance = exp(-(bR * depthR + bM * depthM));
}


vec3 hash33(vec3 p)
{
    p = fract(p * vec3(443.8975,397.2973, 491.1871));
    p += dot(p.zxy, p.yxz+19.27);
    return fract(vec3(p.x * p.y, p.z*p.x, p.y*p.z));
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

//RAIN STUFF
vec3 N31(float p) {
    //  3 out, 1 in... DAVE HOSKINS
   vec3 p3 = fract(vec3(p) * vec3(.1031,.11369,.13787));
   p3 += dot(p3, p3.yzx + 19.19);
   return fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x));
}

float SawTooth(float t) {
    return cos(t+cos(t))+sin(2.*t)*.2+sin(4.*t)*.02;
}

float DeltaSawTooth(float t) {
    return 0.4*cos(2.*t)+0.08*cos(4.*t) - (1.-sin(t))*sin(t+cos(t));
}

vec2 GetDrops(vec2 uv, float seed, float m) {

    float t2 = t+m;
    vec2 o = vec2(0.);

    #ifndef DROP_DEBUG
    uv.y += t2*.05;
    #endif

    uv *= vec2(40., 10.0)*2.;
    vec2 id = floor(uv);
    vec3 n = N31(id.x + (id.y+seed)*546.3524);
    vec2 bd = fract(uv);

    vec2 uv2 = bd;

    bd -= 0.5;

    bd.y*=4.;

    bd.x += (n.x-.5)*rainy;

    t2 += n.z * 6.28;
    float slide = SawTooth(t2);

    float ts = 1.5;
    vec2 trailPos = vec2(bd.x*ts, (fract(bd.y*ts*2.-t2*2.)-.5)*.5);

    bd.y += slide*2.;								// make drops slide down

    #ifdef HIGH_QUALITY
    float dropShape = bd.x*bd.x;
    dropShape *= DeltaSawTooth(t);
    bd.y += dropShape;								// change shape of drop when it is falling
    #endif

    float d = length(bd);							// distance to main drop

    float trailMask = S(-.2, .2, bd.y);				// mask out drops that are below the main
    trailMask *= bd.y;								// fade dropsize
    float td = length(trailPos*max(.5, trailMask));	// distance to trail drops

    float mainDrop = S(.4, .2, d);
    float dropTrail = S(.1, .02, td);

    dropTrail *= trailMask;
    o = mix(bd*mainDrop, trailPos, dropTrail);		// mix main drop and drop trail

    #ifdef DROP_DEBUG
    if(uv2.x<.02 || uv2.y<.01) o = vec2(1.);
    #endif

    return o;
}
//END RAIN STUFF

void mainImage( out vec4 fragColor, in vec2 fragCoord ) {

	float AR = iResolution.x/iResolution.y;
    float M = 1.0;

   	vec2 uv0 = (fragCoord.xy / iResolution.xy);
    uv0 *= M;

    vec2 uv = uv0 * (2.0*M) - (1.0*M);
    uv.x *=AR;

	Ds = normalize(vec3(SUN_AZIMUTH, SUN_ELEVATION, (fov/-2.0)));

	vec3 O = vec3(0., cameraheight, 0.);
	vec3 D = normalize(vec3(uv.x, uv.y + CAMERA_PITCH, -(fov*M)));

	vec3 color = vec3(0.);

    float day_factor = smoothstep(-0.05, 0.15, SUN_ELEVATION);
    float staratt = 1.0 - day_factor;
    float scatatt = 1.0 - day_factor;

	if (D.y < -ts) {
        // --- GROUND PLANE LOGIC ---
        // The camera ray is pointing down, so it hits the ground.

        // 1. Find the intersection point on the plane y=0
        float L = -O.y / D.y; // Distance to intersection
        vec3 p = O + D * L;   // World-space position of the point on the ground

        // 2. Calculate the lighting at that point on the ground
        // Direct light from the sun, attenuated by atmosphere and clouds (creates shadows)
        vec3 directLight = I * sunTransmittance(p);
        // A simple ambient light to simulate skylight, so shadows aren't pure black
        vec3 ambientLight = vec3(0.2, 0.2, 0.2) * (day_factor * 0.8 + 0.2);
        // The intrinsic color of the ground (albedo)
		vec3 groundAlbedo = vec3(0.02, 0.04, 0.02);
        // The total light reflected by the ground surface
        vec3 groundRadiance = groundAlbedo * (directLight + ambientLight);

        // 3. Calculate atmospheric effects between the camera and the ground point
        vec3 atm_inscatter, atm_transmittance;
        atmosphere(O, D, L, atm_inscatter, atm_transmittance);

        // 4. The final color is the atmospheric haze (in-scattering) plus the
        // ground's color, attenuated by its travel through the atmosphere.
        color = atm_inscatter + groundRadiance * atm_transmittance;

	}
    else {
        // --- SKY LOGIC (Original Method) ---
        // The ray is pointing up, so we render the sky.
        vec3 sky_color = vec3(0.);
        vec3 scat = vec3(0.); // Night glow term from original shader
        scatter(O, D, sky_color, scat, t); // Calculate scattered sky light

        // Add stars and aurora for night/dusk scenes
     	vec3 star = stars(D);
        vec4 aur = vec4(0.);
        if (day_factor < 0.8) { // Is it night time?
            float fade = smoothstep(0.,0.01,abs(D.y))*0.5+0.9;
            aur = aurora(O, D) * fade;
        }

        // Combine all sky elements
        color = sky_color;
        color += scat * scatatt;
        color += star * staratt;
        color += aur.rgb * scatatt * AURORA_INTENSITY;
    }

    #if ENABLE_RAIN
    vec2 drops = vec2(0.);
    if (rainmulti > 1.0){
        drops = GetDrops(uv0, 1., 1.); // Use uv0 for screen-space effect
        color.rgb += (drops.x+drops.y)*0.5; // Add drops as a greyscale value
    }
    #endif

	fragColor = vec4(pow(color, vec3(1.0/2.2)), 1.); //gamma correct
}