f=$1; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $f; ffmpeg -hide_banner -i $f -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I:|Peak:)"
ffmpeg -y -v error -i $f -vf "fps=1/2.2,scale=216:-1,tile=10x3" -frames:v 1 -update 1 chk_${f%.mp4}.jpg; ls -la $f
