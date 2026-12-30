export THREE128=/tmp/film/three/package/build/three.min.js; cd /tmp/film
n=8500; for s in car enter out row dance putt sizzle decks pinball plane; do for f in wide tall; do n=$((n+1)); echo $f $s $n; done; done | xargs -P3 -L1 sh -c 'for k in 1 2 3; do node film.mjs $0 $1 $2 > log/$0-$1 2>&1; grep -q "s each" log/$0-$1 && break; done; python3 comp.py f/$0-$1'
touch log/ALLDONE
