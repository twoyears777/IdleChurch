export PMAX=4; lauf(){ for s in 1 2 3 4; do A=$1 B=$2 AUTO=$3 SAAT=$s timeout 100 node netztest.mjs misch 60 60 ja > g_$1_$3_$s.txt 2>&1 & done; wait; cat g_$1_$3_*.txt | grep -oE '"siege.*' | python3 -c "
import sys,json,collections
w=collections.Counter()
for l in sys.stdin: w.update(json.loads('{'+l)['siege'])
n=sum(w.values()); print('$1 gegen $2, Server zielt: $3 | Siege', w['A'],':',w['B'],' %.0f %% (Zufall +-%.0f)'%(100*w['A']/n,100/n**.5))"; }
lauf wlan wlan 1; lauf lte wlan 0; lauf lte wlan 1; lauf schlecht wlan 0; lauf schlecht wlan 1; rm -f g_*.txt
