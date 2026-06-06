'use client'
import dynamic from 'next/dynamic'

const CircuitBoard = dynamic(() => import('@/components/ui/CircuitBoard'), { ssr: false })

export default function CircuitBoardLazy() {
  return <CircuitBoard />
}
