cd /tmp/claude-0/s/253841422957/scratchpad/doc/ep; e=$1
../../tts/bin/python voz.py $e 2>&1 | grep "^$e"; ../../tts/bin/python ../../voz/f0.py ../../voz/$e/*.wav; python3 caps.py $e; python3 mix.py $e; node render.js $e $(python3 ts.py $e); echo PREP $e
