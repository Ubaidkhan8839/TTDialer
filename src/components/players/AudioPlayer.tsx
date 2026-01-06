// import { useEffect, useRef, useState } from "react";

// // PROJECT IMPORT
// //import { baseUrl } from "@/API/baseURL";
// import { Icon, Slider } from "../ui-components";
// import { downloadFile, formatTime } from "@/helperFunctions";

// // TYPES
// interface AudioPlayerProps {
//   className?: string;
//   src: string;
//   name: string;
//   index?: number;
// }

// const baseUrl = process.env.BASE_URL;

// const AudioPlayer = (props: AudioPlayerProps) => {
//   const { className, src, name } = props;

//   const [isPlaying, setIsPlaying] = useState<boolean>(false);
//   const [timeStatus, setTimeStatus] = useState<any>(0);
//   const [duration, setDuration] = useState<any>(0);
//   const [volume, setVolume] = useState<any>(100);
//   const [volumeVisible, setVolumeVisible] = useState<boolean>(false);
//   const ref = useRef<any>();

//   useEffect(() => {
//     getUrl();
//     if (!ref?.current) return;
//     ref?.current?.load();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [ref]);

//   useEffect(() => {
//     if (!ref?.current) return;
//     if (isPlaying) {
//       ref.current.play();
//     } else {
//       ref.current.pause();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isPlaying, ref]);

//   useEffect(() => {
//     if (!ref?.current) return;
//     const v = (parseInt(volume, 10) || 0) / 100;
//     ref.current.volume = v;
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [volume, ref]);

//   // Play or Pause Audio
//   const onPlayPause = () => {
//     setIsPlaying(!isPlaying);
//   };

//   // Set Time Status for Progress Bar & Show Time
//   const onTimeUpdate = (e: any) => {
//     if (e.target.paused) {
//       setIsPlaying(false);
//       setTimeStatus(0);
//     }
//     setTimeStatus(e.target?.currentTime);
//   };

//   // Get URL for Audio
//   const getUrl = () => {
//     const url = `${baseUrl}/${src}`;
//     return url;
//   };
// console.log("getUrlgetUrl",getUrl());

//   const onChange = (e: any) => {
//     ref.current.currentTime = e.target.value;
//     setTimeStatus(e.target.value);
//   };

//   return (
//     <div className="relative">
//       {volumeVisible && (
//         <div className={`absolute right-14 top-0`}>
//           <Slider
//             className="z-50"
//             vertical
//             value={volume}
//             onChange={(e: any) => {
//               setVolume(e.target.value);
//             }}
//           />
//         </div>
//       )}
//       <audio
//         ref={ref}
//         onTimeUpdate={onTimeUpdate}
//         onLoadedMetadata={(e: any) => {
//           setDuration(e.target?.duration ? e.target?.duration : 0);
//         }}
//       >
//         <source src={getUrl()} />
//       </audio>
//       <div className={`${className} flex gap-4 items-center`}>
//         <Icon
//           name={isPlaying ? "Close" : "Play"}
//           width={20}
//           height={20}
//           alt="Play"
//           onClick={onPlayPause}
//         />
//         <span>
//           {formatTime(timeStatus)}/ {formatTime(duration)}
//         </span>
//         <input
//           className="!bg-primary-v10 h-1 focus:bg-primary focus:accent-primary focus:outline-none outline-none accent-primary"
//           type="range"
//           min={0}
//           max={Math.floor(duration)}
//           step="1"
//           value={timeStatus}
//           onMouseUp={onChange}
//           onChange={onChange}
//         />
//         <Icon
//           name="Volume"
//           width={20}
//           height={20}
//           alt="Volume"
//           onClick={() => {
//             setVolumeVisible(!volumeVisible);
//           }}
//         />
//         <Icon
//           name="Download"
//           width={20}
//           height={20}
//           alt="Download"
//           onClick={() => {
//             downloadFile(getUrl(), name);
//           }}
//         />
//       </div>
//     </div>
//   );
// };

// export default AudioPlayer;

import { useEffect, useRef, useState } from "react";
import { Icon, Slider } from "../ui-components";
import { downloadFile, formatTime } from "@/helperFunctions";

interface AudioPlayerProps {
  className?: string;
  src: string;
  name: string;
  index?: number;
}

const baseUrl = process.env.BASE_URL || "";

const AudioPlayer = ({ className, src, name }: AudioPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeStatus, setTimeStatus] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [volumeVisible, setVolumeVisible] = useState(false);

  const ref = useRef<HTMLAudioElement>(null);
  const audioUrl = `${baseUrl.replace(/\/$/, "")}/${src.replace(/^\//, "")}`;
  console.log("audioUrl", audioUrl);

  // Auto pause other audio elements
  useEffect(() => {
    const current = ref.current;
    if (!current) return;

    if (isPlaying) {
      current.play().catch(console.error);
    } else {
      current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (ref.current) {
      ref.current.volume = volume / 100;
    }
  }, [volume]);

  const onPlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const onTimeUpdate = (e: any) => {
    setTimeStatus(e.target.currentTime || 0);
  };

  const onChange = (e: any) => {
    if (ref.current) {
      ref.current.currentTime = e.target.value;
      setTimeStatus(e.target.value);
    }
  };
  useEffect(() => {
    const interval = setInterval(() => {
      const dur = ref.current?.duration;
      if (dur && !isNaN(dur)) {
        setDuration(dur);
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      {volumeVisible && (
        <div className="absolute right-14 top-0">
          <Slider
            vertical
            value={volume}
            onChange={(e: any) => setVolume(e.target.value)}
          />
        </div>
      )}

      <audio
        ref={ref}
        onTimeUpdate={(e: any) => setTimeStatus(e.target.currentTime || 0)}
        onLoadedMetadata={(e: any) => {
          const dur = e.target.duration;
          if (!isNaN(dur)) {
            setDuration(dur);
          }
        }}
      >
        <source src={audioUrl} type="audio/wav" />
        Your browser does not support the audio element.
      </audio>

      <div className={`${className} flex gap-4 items-center`}>
        <Icon
          name={isPlaying ? "Close" : "Play"}
          width={20}
          height={20}
          alt="Play"
          onClick={onPlayPause}
        />
        <span>
          {formatTime(timeStatus)} / {formatTime(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={Math.floor(duration)}
          step="1"
          value={timeStatus}
          onChange={onChange}
          className="!bg-primary-v10 h-1 focus:accent-primary outline-none accent-primary"
        />

        <Icon
          name="Volume"
          width={20}
          height={20}
          alt="Volume"
          onClick={() => setVolumeVisible(!volumeVisible)}
        />

        <Icon
          name="Download"
          width={20}
          height={20}
          alt="Download"
          onClick={() => downloadFile(audioUrl, name)}
        />
      </div>
    </div>
  );
};

export default AudioPlayer;
