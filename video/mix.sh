#!/bin/bash
# video/mix.sh frames/ sfx.wav out.mp4 voice.wav music.mp3
# The music and effects drop while Sarah speaks. The whole mix is set to about -14 LUFS, the usual level for YouTube and social posts.
# With frames/ given as "-", only the sound is made, as out.wav.
set -e
F=$1 S=$2 O=$3 V=$4 M=$5
W=${O%.*}.wav
ffmpeg -y -loglevel error -i "$V" -i "$M" -i "$S" -filter_complex "[0:a]aresample=48000,highpass=f=80,acompressor=threshold=0.1:ratio=3:attack=8:release=150:makeup=2.2,aformat=channel_layouts=stereo,asplit=3[v][k][j];[1:a]aresample=48000,bass=g=-7:f=110,volume=1[m];[m][k]sidechaincompress=threshold=0.02:ratio=4:attack=80:release=450:knee=4[d];[2:a]aresample=48000,bass=g=-4:f=90,volume=0.55,aformat=channel_layouts=stereo[s];[s][j]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=300[e];[v][d][e]amix=inputs=3:normalize=0:duration=first[a]" -map "[a]" -c:a pcm_f32le "$W.tmp.wav"
I=$(ffmpeg -hide_banner -nostats -i "$W.tmp.wav" -af ebur128 -f null - 2>&1 | awk '/^ *I:/{print $2}' | tail -1)
ffmpeg -y -loglevel error -i "$W.tmp.wav" -af "volume=$(awk "BEGIN{print -13.6-($I)}")dB,alimiter=limit=0.8:level=0:attack=3:release=60" -c:a pcm_s16le "$W"
rm "$W.tmp.wav"
[ "$F" = - ] || ffmpeg -y -loglevel error -framerate 30 -i "$F/f%05d.jpg" -i "$W" -shortest -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$O"
