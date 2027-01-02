cd /tmp/claude-0/s/395870897372/scratchpad/web9; export STUDIO_TMP=$PWD/stu T=2
L=$(node -e "const K=require('./keys.json');console.log(K.map(k=>k.f).filter(f=>f>=$1&&f<=$2).filter((_,i)=>i%$4==$3).join(','))")
python3 mac5.py $3 $4 key 100 14 $L && python3 schicht.py $3 $4 key $L
