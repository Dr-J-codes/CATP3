from fastapi import FastAPI, Query, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ytmusicapi import YTMusic
import yt_dlp
import logging

logging.basicConfig(level=logging.INFO)

app = FastAPI()
yt = YTMusic()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/search")
def search_music(query: str = Query(...)):
    results = yt.search(query, filter="songs")
    songs = [
        {
            "title": s["title"],
            "videoId": s["videoId"],
            "artists": [a["name"] for a in s["artists"]],
            "thumbnail": s["thumbnails"][-1]["url"],
            "duration": s.get("duration"),
        }
        for s in results
    ]
    return songs

@app.get("/stream/{videoId}")
def stream_music(videoId: str):
    try:
        print(f"Streaming videoId: {videoId}")
        ydl_opts = {
            'format': 'bestaudio/best',
            'noplaylist': True,
            'quiet': False,
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={videoId}", download=False)
            
            # Find best audio format
            audio_url = None
            if 'url' in info:
                audio_url = info['url']
            elif 'formats' in info:
                # Prefer audio-only formats
                for fmt in info['formats']:
                    if fmt.get('acodec') != 'none' and fmt.get('vcodec') == 'none':
                        audio_url = fmt['url']
                        break
                # Fallback to any format with audio
                if not audio_url:
                    for fmt in info['formats']:
                        if fmt.get('acodec') != 'none':
                            audio_url = fmt['url']
                            break
            
            if not audio_url:
                raise HTTPException(status_code=404, detail="No audio stream found")
            
            print(f"Redirecting to: {audio_url[:100]}...")
            return Response(status_code=302, headers={"Location": audio_url})
    except Exception as e:
        print(f"Stream error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to stream: {str(e)}")

@app.get("/download/{videoId}")
def download_music(videoId: str):
    try:
        print(f"Downloading videoId: {videoId}")
        ydl_opts = {
            'format': 'bestaudio/best',
            'noplaylist': True,
            'quiet': False,
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={videoId}", download=False)
            
            # Find best audio format
            audio_url = None
            if 'url' in info:
                audio_url = info['url']
            elif 'formats' in info:
                # Prefer audio-only formats
                for fmt in info['formats']:
                    if fmt.get('acodec') != 'none' and fmt.get('vcodec') == 'none':
                        audio_url = fmt['url']
                        break
                # Fallback to any format with audio
                if not audio_url:
                    for fmt in info['formats']:
                        if fmt.get('acodec') != 'none':
                            audio_url = fmt['url']
                            break
            
            if not audio_url:
                raise HTTPException(status_code=404, detail="No audio stream found")
            
            print(f"Download redirecting to: {audio_url[:100]}...")
            return Response(status_code=302, headers={"Location": audio_url})
    except Exception as e:
        print(f"Download error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to download: {str(e)}")
