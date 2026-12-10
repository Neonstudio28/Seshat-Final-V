import './SpectralTiles.css'

const tiles = Array.from({ length: 42 }, (_, index) => index)

export default function SpectralTiles({ className = '' }: { className?: string }) {
  return (
    <div className={`spectral-tiles ${className}`}>
      <div className="spectral-tiles__light spectral-tiles__light--sage" />
      <div className="spectral-tiles__light spectral-tiles__light--gold" />
      <div className="spectral-tiles__light spectral-tiles__light--pine" />
      <div className="spectral-tiles__floor">
        {tiles.map((tile) => <span key={tile} className="spectral-tiles__tile" />)}
      </div>
      <div className="spectral-tiles__grain" />
      <div className="spectral-tiles__fog" />
    </div>
  )
}
