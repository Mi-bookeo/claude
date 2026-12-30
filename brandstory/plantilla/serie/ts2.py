import json,sys
E=json.loads(open(sys.argv[1]+'/data.js').read()[10:]);T=E['TS']+[E['DUR']];n=len(T)-1;r=[0]
for i in range(n-1):r+=[T[i]+(T[i+1]-T[i])*.5,T[i+1]-.12]
print(','.join(f'{x:.2f}' for x in r))
