import glob
s={l.split('|')[0] for f in glob.glob('memo/*.txt') for l in open(f)}
bad=[(f,l) for f in glob.glob('memo/*.txt') for l in open(f) if l.count('|')!=2]
n=[l.rstrip('\n').split('|') for l in open('nomemo.txt')]
left=[x for x in n if x[1] not in s];print('bad',bad,'extra',s-{x[1] for x in n},'left',len(left))
open('left.txt','w').write('\n'.join(f"{x[1]}|{x[2]}" for x in left))
