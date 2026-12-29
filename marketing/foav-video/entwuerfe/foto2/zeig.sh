# bash zeig.sh <ordner> <unterbilder> <spalten> <breite> <bilder...>
o=$1;n=$2;s=$3;b=$4;shift 4;rm -rf $o;A=("$@");for k in 0 1 2 3;do L=();for((i=k;i<${#A[@]};i+=4));do L+=(${A[i]});done;[ ${#L[@]} -gt 0 ]&&node r.js $o $n ${L[@]} & done;wait;bash bogen.sh $o $o.jpg $s $b
