

import React, { Suspense, useEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useGLTF, useTexture, useAnimations } from '@react-three/drei'
import * as Three from 'three'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const DogScene = () => {
  const group = useRef()
  const { scene, animations } = useGLTF('/models/dogModel.glb')

  useThree(({ camera, gl }) => {
    camera.position.z = 0.55
    gl.toneMapping = Three.ReinhardToneMapping
    gl.outputColorSpace = Three.SRGBColorSpace
  })

  const { actions } = useAnimations(animations, group)

  useEffect(() => {
    console.log('Animations:', animations)
    console.log('Actions:', actions)
    if (actions && actions["Take 001"]) {
      actions["Take 001"].play()
    }
  }, [actions, animations])

  const [normalMap, sampleMatCap, branchMap, branchNormalMap] = useTexture([
    "/models/dog_normals.jpg",
    "/matcap/matcap_02.png",
    "/models/branches_diffuse.jpg",
    "/models/branches_normals.jpg"
  ]).map(texture => {
    texture.flipY = false
    texture.colorSpace = Three.SRGBColorSpace
    return texture
  })

  const dogMaterial = new Three.MeshMatcapMaterial({
    normalMap: normalMap,
    matcap: sampleMatCap
  })

  const branchesMaterial = new Three.MeshMatcapMaterial({
    normalMap: branchNormalMap,
    map: branchMap
  })

  scene.traverse((child) => {
    if (child.name.includes("DOG")) {
      child.material = dogMaterial
    } else {
      child.material = branchesMaterial
    }
  })

  useGSAP(() => {
    const timeLine = gsap.timeline({
      scrollTrigger: {
        trigger: "#section-1",
        endTrigger: "#section-3",
        start: "top top",
        end: "bottom bottom",
        // markers: true,
        scrub: true
      }
    })

    timeLine
      .to(group.current.position, {
        z: "-=0.75",
        y: "+=0.1"
      }).to(group.current.rotation, {
        x: `+=${Math.PI / 15}`
      })
      .to(group.current.rotation, {
        y: `-=${Math.PI}`
      }, "third")
      .to(group.current.position, {
        x: "-=0.15",
        z: "+=0.7",
        y: "-=0.06"
      }, "third")
  }, [])

  return (
    <group ref={group}>
      <primitive
        object={scene}
        position={[0.25, -0.55, 0]}
        rotation={[0, Math.PI / 3.9, 0]}
      />
    </group>
  )
}

const Dog = () => {
  return (
    <>
      <main>
        <Canvas id='canvas-elem' style={{
          height: "100vh",
          width: "100vw",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 1,

        }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[0, 5, 5]} intensity={1} />
          <Suspense fallback={null}>
            <DogScene />
          </Suspense>
        </Canvas>
      </main>
    </>
  )
}

export default Dog