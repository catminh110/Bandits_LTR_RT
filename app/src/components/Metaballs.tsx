import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
uniform vec3 uBlob1Center;
uniform vec3 uBlob2Center;
uniform vec3 uBlob3Center;
uniform vec3 uBlob4Center;
uniform vec3 uBlob5Center;
uniform vec3 uBaseColor;
uniform float uBlobRadius;

varying vec3 vNormal;
varying vec3 vPosition;

float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

float sphereSDF(vec3 p, vec3 center, float radius) {
    return length(p - center) - radius;
}

void main() {
    vec3 color = uBaseColor;

    float d1 = sphereSDF(vPosition, uBlob1Center, uBlobRadius);
    float d2 = sphereSDF(vPosition, uBlob2Center, uBlobRadius);
    float d3 = sphereSDF(vPosition, uBlob3Center, uBlobRadius);
    float d4 = sphereSDF(vPosition, uBlob4Center, uBlobRadius);
    float d5 = sphereSDF(vPosition, uBlob5Center, uBlobRadius);

    float dist = smin(d1, d2, 0.4);
    dist = smin(dist, d3, 0.4);
    dist = smin(dist, d4, 0.4);
    dist = smin(dist, d5, 0.4);

    float edge = 1.0 - smoothstep(-0.1, 0.3, dist);
    float innerGlow = 1.0 - smoothstep(-0.5, 0.0, dist);

    vec3 blobColor = mix(
        vec3(0.12, 0.20, 0.35),
        vec3(0.31, 0.47, 0.55),
        innerGlow
    );

    vec3 highlightColor = mix(
        blobColor,
        vec3(0.71, 0.78, 0.69),
        innerGlow * 0.3
    );

    vec3 viewDir = normalize(-vPosition);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);

    vec3 finalColor = mix(uBaseColor, highlightColor, edge);
    finalColor += vec3(0.71, 0.78, 0.69) * fresnel * 0.15;

    float alpha = edge * 0.85;

    gl_FragColor = vec4(finalColor, alpha);
}
`;

const BLOB_CONFIGS = [
    { a: 1.0, b: 1.3, delta: 0, scale: 0.4, offset: [0.0, 0.0, 0.0] as const },
    { a: 1.1, b: 1.7, delta: Math.PI / 4, scale: 0.35, offset: [0.2, -0.1, 0.1] as const },
    { a: 0.9, b: 1.5, delta: Math.PI / 2, scale: 0.3, offset: [-0.15, 0.2, -0.05] as const },
    { a: 1.2, b: 1.4, delta: Math.PI / 3, scale: 0.38, offset: [0.1, 0.15, -0.1] as const },
    { a: 0.8, b: 1.6, delta: Math.PI / 6, scale: 0.32, offset: [-0.2, -0.15, 0.05] as const },
];

interface Uniforms {
  [key: string]: THREE.IUniform;
  uBlob1Center: { value: THREE.Vector3 };
  uBlob2Center: { value: THREE.Vector3 };
  uBlob3Center: { value: THREE.Vector3 };
  uBlob4Center: { value: THREE.Vector3 };
  uBlob5Center: { value: THREE.Vector3 };
  uBaseColor: { value: THREE.Color };
  uBlobRadius: { value: number };
}

export default function Metaballs() {
    const meshRef = useRef<THREE.Mesh>(null);
    const timeRef = useRef(0);

    const uniforms = useMemo<Uniforms>(
        () => ({
            uBlob1Center: { value: new THREE.Vector3(0, 0, 0) },
            uBlob2Center: { value: new THREE.Vector3(0, 0, 0) },
            uBlob3Center: { value: new THREE.Vector3(0, 0, 0) },
            uBlob4Center: { value: new THREE.Vector3(0, 0, 0) },
            uBlob5Center: { value: new THREE.Vector3(0, 0, 0) },
            uBaseColor: { value: new THREE.Color(0.039, 0.086, 0.157) },
            uBlobRadius: { value: 0.35 },
        }),
        []
    );

    useFrame((_, delta) => {
        timeRef.current += delta * 0.15;
        const t = timeRef.current;

        const blobCenters = [
            uniforms.uBlob1Center,
            uniforms.uBlob2Center,
            uniforms.uBlob3Center,
            uniforms.uBlob4Center,
            uniforms.uBlob5Center,
        ];

        BLOB_CONFIGS.forEach((blob, i) => {
            const x = blob.scale * Math.sin(blob.a * t + blob.delta) + blob.offset[0];
            const y = blob.scale * Math.sin(blob.b * t) + blob.offset[1];
            const z = blob.scale * 0.3 * Math.sin((blob.a + blob.b) * t * 0.5) + blob.offset[2];
            blobCenters[i].value.set(x, y, z);
        });
    });

    return (
        <mesh ref={meshRef}>
            <sphereGeometry args={[1, 64, 64]} />
            <shaderMaterial
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                uniforms={uniforms}
                transparent
                depthWrite={false}
            />
        </mesh>
    );
}
