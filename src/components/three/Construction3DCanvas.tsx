'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Construction3DCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Scene setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.035)

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 14)

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0

    container.appendChild(renderer.domElement)

    // Main Group
    const constructionGroup = new THREE.Group()
    scene.add(constructionGroup)

    // 1. Central Core Wireframe (Slate & Lime Accent)
    const coreGeo = new THREE.IcosahedronGeometry(2.2, 1)
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      wireframe: true,
      emissive: 0x1e293b,
      emissiveIntensity: 0.2,
      roughness: 0.1,
      metalness: 0.9
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    constructionGroup.add(coreMesh)

    // Inner glowing sphere
    const innerGeo = new THREE.SphereGeometry(1.3, 32, 32)
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x84cc16,
      emissiveIntensity: 0.6,
      roughness: 0.2
    })
    const innerMesh = new THREE.Mesh(innerGeo, innerMat)
    constructionGroup.add(innerMesh)

    // Outer Orbiting Rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x334155, wireframe: true, opacity: 0.35, transparent: true })
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.04, 16, 100), ringMat)
    ring1.rotation.x = Math.PI / 3
    constructionGroup.add(ring1)

    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x64748b, wireframe: true, opacity: 0.4, transparent: true })
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.05, 16, 100), ring2Mat)
    ring2.rotation.y = Math.PI / 4
    constructionGroup.add(ring2)

    // 2. Orbiting Floating Building Blocks
    const blocksGroup = new THREE.Group()
    constructionGroup.add(blocksGroup)

    const blockCount = 18
    const blocks: { mesh: THREE.Mesh; speed: number; orbitRadius: number; initialAngle: number; yOffset: number }[] = []

    const blockGeometries = [
      new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.OctahedronGeometry(0.6),
      new THREE.TetrahedronGeometry(0.7)
    ]

    const blockMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.2, metalness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.6 })
    ]

    for (let i = 0; i < blockCount; i++) {
      const geo = blockGeometries[i % blockGeometries.length]
      const mat = blockMaterials[i % blockMaterials.length]
      const mesh = new THREE.Mesh(geo, mat)

      const orbitRadius = 4 + Math.random() * 4.5
      const initialAngle = (i / blockCount) * Math.PI * 2
      const yOffset = (Math.random() - 0.5) * 4

      mesh.position.x = Math.cos(initialAngle) * orbitRadius
      mesh.position.z = Math.sin(initialAngle) * orbitRadius
      mesh.position.y = yOffset

      blocksGroup.add(mesh)
      blocks.push({
        mesh,
        speed: 0.3 + Math.random() * 0.5,
        orbitRadius,
        initialAngle,
        yOffset
      })
    }

    // 3. Particle Field
    const particleCount = 1000
    const particleGeo = new THREE.BufferGeometry()
    const particlePositions = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 35
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 35
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 35
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))

    const particleMat = new THREE.PointsMaterial({
      color: 0x475569,
      size: 0.07,
      transparent: true,
      opacity: 0.5
    })

    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5)
    dirLight.position.set(5, 10, 7)
    scene.add(dirLight)

    // Mouse Interaction
    let mouseX = 0
    let mouseY = 0

    const handleMouseMove = (event: MouseEvent) => {
      const windowHalfX = window.innerWidth / 2
      const windowHalfY = window.innerHeight / 2
      mouseX = (event.clientX - windowHalfX) * 0.001
      mouseY = (event.clientY - windowHalfY) * 0.001
    }

    window.addEventListener('mousemove', handleMouseMove)

    // Resize Handler
    const handleResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    // Animation Loop
    let animationFrameId: number
    const timer = new THREE.Timer()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      timer.update()
      const elapsedTime = timer.getElapsed()

      coreMesh.rotation.x = elapsedTime * 0.3
      coreMesh.rotation.y = elapsedTime * 0.5
      innerMesh.rotation.y = -elapsedTime * 0.6

      ring1.rotation.z = elapsedTime * 0.2
      ring2.rotation.x = elapsedTime * 0.25

      constructionGroup.rotation.y += (mouseX - constructionGroup.rotation.y) * 0.05
      constructionGroup.rotation.x += (mouseY - constructionGroup.rotation.x) * 0.05

      blocks.forEach((block) => {
        const currentAngle = block.initialAngle + elapsedTime * block.speed * 0.4
        block.mesh.position.x = Math.cos(currentAngle) * block.orbitRadius
        block.mesh.position.z = Math.sin(currentAngle) * block.orbitRadius
        block.mesh.position.y = block.yOffset + Math.sin(elapsedTime * 1.5 + block.initialAngle) * 0.5

        block.mesh.rotation.x += 0.01
        block.mesh.rotation.y += 0.02
      })

      particles.rotation.y = elapsedTime * 0.03
      particles.rotation.x = elapsedTime * 0.015

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div className='relative w-full h-full min-h-[380px] sm:min-h-[480px] flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50 via-white to-slate-100 border border-slate-200 shadow-sm'>
      {/* 3D Canvas Container */}
      <div ref={containerRef} className='absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing' />
    </div>
  )
}
