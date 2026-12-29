export class VideoRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording = false;

  public startRecording(
    canvas: HTMLCanvasElement,
    audioStream: MediaStream | null,
    fps = 30
  ): boolean {
    if (this.isRecording) return false;
    this.recordedChunks = [];

    try {
      // 1. Capture video stream from canvas
      const videoStream = canvas.captureStream(fps);

      // 2. Combine with audio stream tracks if available
      const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

      if (audioStream) {
        audioStream.getAudioTracks().forEach((track) => {
          combinedTracks.push(track);
        });
      }

      const combinedStream = new MediaStream(combinedTracks);

      // 3. Find best supported mime type
      const possibleTypes = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];

      let selectedType = '';
      for (const type of possibleTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          selectedType = type;
          break;
        }
      }

      const options: MediaRecorderOptions = selectedType ? { mimeType: selectedType } : {};
      this.mediaRecorder = new MediaRecorder(combinedStream, options);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(200); // 200ms slice chunks
      this.isRecording = true;
      return true;
    } catch (e) {
      console.error('Failed to start MediaRecorder:', e);
      return false;
    }
  }

  public stopRecording(): Promise<{ blob: Blob; url: string; ext: string }> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.isRecording) {
        reject(new Error('Recorder is not active'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        this.isRecording = false;
        const mimeType = this.mediaRecorder?.mimeType || 'video/webm';
        const isMp4 = mimeType.includes('mp4');
        const ext = isMp4 ? 'mp4' : 'webm';
        const blob = new Blob(this.recordedChunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        resolve({ blob, url, ext });
      };

      this.mediaRecorder.stop();
    });
  }

  public isCurrentlyRecording(): boolean {
    return this.isRecording;
  }
}

export const videoRecorder = new VideoRecorderService();
