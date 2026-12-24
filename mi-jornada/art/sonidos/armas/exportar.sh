# pasa los wav a mp3 mono 44.1 kHz y los deja en el juego
D=$1; cd /home/claude/taller/sal; for f in *.wav b/*.wav; do echo "$f"; done | xargs -P8 -I{} sh -c 'ffmpeg -v error -y -i "{}" -map_metadata -1 -ac 1 -ar 44100 -c:a libmp3lame -b:a 112k "'$D'/$(echo {} | sed s/wav$/mp3/)"'
