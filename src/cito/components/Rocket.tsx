/** Bliep's rocket. Parts 1-13 appear as days are completed; the rest is a dashed outline. */
export function Rocket({ parts, fresh, launch = false }: { parts: number; fresh?: number; launch?: boolean }) {
  const cls = (n: number) => `part${n > parts ? ' missing' : ''}${n === fresh ? ' fresh' : ''}`
  return (
    <svg viewBox="0 0 200 300" className={`rocket${launch ? ' launch' : ''}`} role="img" aria-label={`Raket met ${parts} van de 13 onderdelen`}>
      <g className={cls(13)}><path d="M78 244 Q100 318 122 244 Z" fill="#FF9F43" /><path d="M88 244 Q100 288 112 244 Z" fill="#FFE066" /></g>
      <g className={cls(5)}><path d="M64 168 L30 218 V240 L64 222 Z" fill="#E8509A" /></g>
      <g className={cls(6)}><path d="M136 168 L170 218 V240 L136 222 Z" fill="#E8509A" /></g>
      <g className={cls(10)}><rect x="8" y="120" width="50" height="26" rx="3" fill="#3E6FE0" /><rect x="142" y="120" width="50" height="26" rx="3" fill="#3E6FE0" /></g>
      <g className={cls(7)}><path d="M78 224 H122 L130 244 H70 Z" fill="#8892B0" /></g>
      <g className={cls(4)}><path d="M64 142 H136 V210 Q136 224 122 224 H78 Q64 224 64 210 Z" fill="#F4F1FF" /></g>
      <g className={cls(2)}><path d="M64 142 V100 Q64 84 70 70 H130 Q136 84 136 100 V142 Z" fill="#DCD3FA" /></g>
      <g className={cls(1)}><path d="M70 70 Q80 34 100 22 Q120 34 130 70 Z" fill="#E8509A" /></g>
      <g className={cls(3)}><circle cx="100" cy="106" r="19" fill="#8FE3FF" strokeWidth="5" /></g>
      <g className={cls(8)}><path d="M100 22 V6" fill="none" /><circle cx="100" cy="6" r="5" fill="#FFE066" /></g>
      <g className={cls(9)}><rect x="84" y="166" width="32" height="44" rx="15" fill="#B9A6F2" /></g>
      <g className={cls(11)}>{[78, 100, 122].map(x => <circle key={x} cx={x} cy="150" r="5" fill="#FFE066" />)}</g>
      <g className={cls(12)}><rect x="69" y="172" width="9" height="36" rx="4" fill="#5FE0A5" /><rect x="122" y="172" width="9" height="36" rx="4" fill="#5FE0A5" /></g>
    </svg>
  )
}
