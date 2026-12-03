import React from 'react';
import video1 from "./assets/images/video-1.mp4";
import video2 from "./assets/images/video-2.mp4";
import video1Poster from "./assets/images/video-1-poster.jpg";
import video2Poster from "./assets/images/video-2-poster.jpg";

function GuideVideos() {
  return (
    <div className="min-h-[calc(100vh-200px)] bg-gray-50 py-6 sm:py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center items-center">
          {/* Video 1 */}
          <div className="w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden shadow-xl bg-black">
            <video
              className="w-full h-full object-cover"
              controls
              playsInline
              preload="metadata"
              poster={video1Poster}
            >
              <source src={video1} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Video 2 */}
          <div className="w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden shadow-xl bg-black">
            <video
              className="w-full h-full object-cover"
              controls
              playsInline
              preload="metadata"
              poster={video2Poster}
            >
              <source src={video2} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GuideVideos;