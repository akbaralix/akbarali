import { useLocation } from "react-router-dom";
import { FaXmark } from "react-icons/fa6";
import { IoPlay, IoPause } from "react-icons/io5";
import { useAudio } from "./audioStore";
import "./GlobalPlayer.css";

const GlobalPlayer = () => {
  const location = useLocation();
  const {
    isPlaying,
    progress,
    currentTrack,
    trackTitle,
    playTrack,
    stopTrack,
    handleProgressChange,
  } = useAudio();

  // "Men haqimda" sahifasida o'z pleyeri bor, shuning uchun bu yerda ko'rsatilmaydi
  if (location.pathname === "/haqimda" || !currentTrack) return null;

  return (
    <div className="gp-bar" role="region" aria-label="Musiqa pleyeri">
      <button
        type="button"
        className="gp-play"
        onClick={() => playTrack(currentTrack, trackTitle)}
        aria-label={isPlaying ? "Pauza" : "Ijro etish"}
      >
        {isPlaying ? <IoPause /> : <IoPlay />}
      </button>

      <div className="gp-details">
        <span className="gp-title">
          {isPlaying && (
            <span className="gp-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          {trackTitle}
        </span>
        <input
          type="range"
          className="gp-progress"
          min="0"
          max="100"
          step="0.1"
          value={progress}
          aria-label="Ijro joyi"
          onChange={(e) => handleProgressChange(e.target.value)}
          style={{ "--progress": `${progress}%` }}
        />
      </div>

      <button type="button" onClick={stopTrack} className="gp-close" aria-label="Pleyerni yopish">
        <FaXmark />
      </button>
    </div>
  );
};

export default GlobalPlayer;
