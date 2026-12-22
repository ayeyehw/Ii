rm -rf r p; F="i0,i1,i2,i3,ah0,ah1,ah2,h0,h1,h2 h3,hy0,hy1,hy2,y0,y1,g0,g1,g2 g3,yt0,yt1,yt2,t0,t1,t2,t3 tf0,tf1,tf2,f0,f1,f2,f3"
for x in $F; do echo $x; done | xargs -P4 -I{} sh -c '/tmp/claude-0/-home-user-Ii/e97c0329-51eb-569b-b100-87a4866b87e0/scratchpad/blender-venv/bin/python forja3d.py r {} > l_{} 2>&1 || tail -4 l_{}'
python3 pixf.py r p; echo FIN
python3 junta.py; echo FIN2
