type ToggleSize = 'md' | 'sm'

const sizes: Record<ToggleSize, {
  track: string
  thumb: string
  thumbOn: string
  thumbOff: string
}> = {
  md: {
    track:    'w-11 h-6 rounded-full',
    thumb:    'absolute top-[3px] w-[18px] h-[18px] rounded-full transition-all',
    thumbOn:  'left-[23px] bg-black',
    thumbOff: 'left-[3px] bg-muted',
  },
  sm: {
    track:    'w-9 h-5 rounded-full',
    thumb:    'absolute top-0.5 w-4 h-4 rounded-full transition-all',
    thumbOn:  'left-[18px] bg-black',
    thumbOff: 'left-0.5 bg-muted',
  },
}

export default function Toggle({ on, size = 'md' }: { on: boolean; size?: ToggleSize }) {
  const s = sizes[size]
  return (
    <div className={`relative flex-shrink-0 transition-colors ${s.track} ${on ? 'bg-accent' : 'bg-border'}`}>
      <div className={`${s.thumb} ${on ? s.thumbOn : s.thumbOff}`} />
    </div>
  )
}
