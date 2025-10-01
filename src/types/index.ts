// Video Caption Types
export interface CaptionRequest {
  url_video: string;
  url_srt: string;
}

export interface CaptionResponse {
  code: number;
  message: string;
  video_url: string;
  execution: {
    startTime: string;
    endTime: string;
    durationMs: number;
    durationSeconds: number;
  };
  stats: {
    inputVideoSize?: number;
    outputVideoSize?: number;
    compressionRatio?: string;
    ffmpegCommand?: string;
  };
}

// Video Image-to-Video Types
export interface Img2VidRequest {
  url_image: string;
  frame_rate: number;
  duration: number;
}

export interface Img2VidResponse {
  code: number;
  message: string;
  video_url: string;
  execution: {
    startTime: string;
    endTime: string;
    durationMs: number;
    durationSeconds: number;
  };
  stats: {
    inputImage?: string;
    outputVideoSize?: number;
    frameRate?: number;
    videoDuration?: number;
    zoomFactor?: string;
    ffmpegCommand?: string;
  };
}
