# contenus du début de la lecture, des grands nombres, de l'heure et des voyages
LG=['fr','en','id','es']
SYC='b d f l m n p r s t v ch'.split(); SYV=['a','i','o','u','é','ou']
SYL=[c+v for c in SYC for v in SYV]
SPLIT={'fr':'lapin:la-pin mouton:mou-ton banane:ba-na-ne tomate:to-ma-te gateau:gâ-teau chapeau:cha-peau bateau:ba-teau velo:vé-lo robe:ro-be papa:pa-pa maman:ma-man cochon:co-chon elephant:é-lé-phant girafe:gi-ra-fe tortue:tor-tue maison:mai-son soleil:so-leil chocolat:cho-co-lat canard:ca-nard orange:o-ran-ge',
'id':'chat:ku-cing vache:sa-pi poule:a-yam canard:be-bek cheval:ku-da elephant:ga-jah lion:si-nga pain:ro-ti lait:su-su riz:na-si livre:bu-ku ballon:bo-la maison:ru-mah oeil:ma-ta chapeau:to-pi chaussure:se-pa-tu tomate:to-mat banane:pi-sang voiture:mo-bil main:ta-ngan',
'es':'chat:ga-to vache:va-ca canard:pa-to singe:mo-no maison:ca-sa lune:lu-na tomate:to-ma-te cochon:cer-do livre:li-bro robe:ves-ti-do banane:plá-ta-no lait:le-che main:ma-no girafe:ji-ra-fa lapin:co-ne-jo',
'en':'lapin:rab-bit singe:mon-key tigre:ti-ger tomate:to-ma-to banane:ba-na-na citron:lem-on fleur:flow-er maman:mum-my papa:dad-dy crayon:pen-cil tracteur:trac-tor bebe:ba-by'}
PHR='''
chat|lit|Le chat dort dans le lit.|The cat sleeps in the bed.|Kucing tidur di tempat tidur.|El gato duerme en la cama.
singe|banane|Le singe mange une banane.|The monkey eats a banana.|Monyet makan pisang.|El mono come un plátano.
chien|ballon|Le chien joue au ballon.|The dog plays with the ball.|Anjing bermain bola.|El perro juega con la pelota.
lapin|carotte|Le lapin aime la carotte.|The rabbit likes the carrot.|Kelinci suka wortel.|Al conejo le gusta la zanahoria.
papillon|fleur|Le papillon est sur la fleur.|The butterfly is on the flower.|Kupu-kupu di atas bunga.|La mariposa está en la flor.
poisson|mer|Le poisson nage dans la mer.|The fish swims in the sea.|Ikan berenang di laut.|El pez nada en el mar.
fille|livre|La fille lit un livre.|The girl reads a book.|Anak perempuan membaca buku.|La niña lee un libro.
garcon|velo|Le garçon fait du vélo.|The boy rides a bike.|Anak laki-laki naik sepeda.|El niño monta en bicicleta.
bebe|lait|Le bébé boit du lait.|The baby drinks milk.|Bayi minum susu.|El bebé bebe leche.
maman|gateau|Maman fait un gâteau.|Mummy makes a cake.|Ibu membuat kue.|Mamá hace una tarta.
papa|voiture|Papa conduit la voiture.|Daddy drives the car.|Ayah menyetir mobil.|Papá conduce el coche.
poule|oeuf|La poule a un œuf.|The hen has an egg.|Ayam punya telur.|La gallina tiene un huevo.'''
FT=['','','vingt','trente','quarante','cinquante','soixante']; FU="zéro,un,deux,trois,quatre,cinq,six,sept,huit,neuf,dix,onze,douze,treize,quatorze,quinze,seize,dix-sept,dix-huit,dix-neuf".split(',')
def fr(n):
    if n==100: return 'cent'
    if n<20: return FU[n]
    if n<70: t,u=divmod(n,10); return FT[t]+('' if u==0 else ' et un' if u==1 else '-'+FU[u])
    if n<80: return 'soixante'+(' et onze' if n==71 else '-'+FU[n-60])
    return 'quatre-vingts' if n==80 else 'quatre-vingt-'+FU[n-80]
E1="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); E2=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
def en(n): return 'one hundred' if n==100 else E1[n] if n<20 else E2[n//10]+('-'+E1[n%10] if n%10 else '')
I1="nol satu dua tiga empat lima enam tujuh delapan sembilan".split()
def idn(n): return 'seratus' if n==100 else I1[n//10]+' puluh'+(' '+I1[n%10] if n%10 else '')
S1="cero uno dos tres cuatro cinco seis siete ocho nueve".split(); S2=['','','veinti','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa']; S20={21:'veintiuno',22:'veintidós',23:'veintitrés',24:'veinticuatro',25:'veinticinco',26:'veintiséis',27:'veintisiete',28:'veintiocho',29:'veintinueve'}
def es(n): return 'cien' if n==100 else S20[n] if n<30 else S2[n//10]+(' y '+S1[n%10] if n%10 else '')
BIG={l:{n:f(n) for n in range(21,101)} for l,f in zip(LG,(fr,en,idn,es))}
H12={'fr':['']+[f"Il est {['','une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze'][h]} heure{'s' if h>1 else ''}." for h in range(1,13)],'en':['']+[f"It's {E1[h]} o'clock." for h in range(1,13)],
'id':['']+['Jam '+(['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas','dua belas'][h])+'.' for h in range(1,13)],'es':['']+['Es la una.' if h==1 else 'Son las '+['','','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'][h]+'.' for h in range(1,13)]}
# pays : code | nom ×4 ; lieux : id | recherche Commons | phrase ×4
PAYS={'fr':("La France","France","Prancis","Francia"),'id':("L'Indonésie","Indonesia","Indonesia","Indonesia"),'es':("L'Espagne","Spain","Spanyol","España"),'gb':("L'Angleterre","England","Inggris","Inglaterra"),'us':("Les États-Unis","The United States","Amerika Serikat","Estados Unidos")}
LIEUX='''
fr|eiffel|Voici la tour Eiffel, à Paris.|This is the Eiffel Tower, in Paris.|Ini Menara Eiffel, di Paris.|Esta es la torre Eiffel, en París.
fr|stmichel|Voici le Mont-Saint-Michel, au milieu de la mer.|This is Mont Saint-Michel, in the middle of the sea.|Ini Mont Saint-Michel, di tengah laut.|Este es el Monte Saint-Michel, en medio del mar.
fr|chambord|Voici le château de Chambord.|This is Chambord castle.|Ini istana Chambord.|Este es el castillo de Chambord.
fr|lavande|Voici un champ de lavande. Il est tout violet !|This is a lavender field. It is all purple!|Ini ladang lavender. Semuanya ungu!|Este es un campo de lavanda. ¡Es todo morado!
fr|montblanc|Voici le mont Blanc. Il y a beaucoup de neige.|This is Mont Blanc. There is a lot of snow.|Ini gunung Mont Blanc. Banyak salju.|Este es el Mont Blanc. Hay mucha nieve.
id|borobudur|Voici le grand temple de Borobudur.|This is the great temple of Borobudur.|Ini candi Borobudur yang besar.|Este es el gran templo de Borobudur.
id|rizieres|Voici les rizières de Bali. Tout est vert !|These are the rice fields of Bali. Everything is green!|Ini sawah di Bali. Semuanya hijau!|Estos son los arrozales de Bali. ¡Todo es verde!
id|bromo|Voici le volcan Bromo.|This is the Bromo volcano.|Ini gunung Bromo.|Este es el volcán Bromo.
id|komodo|Voici un dragon de Komodo. C'est un très gros lézard !|This is a Komodo dragon. It is a very big lizard!|Ini komodo. Kadal yang sangat besar!|Este es un dragón de Komodo. ¡Es un lagarto muy grande!
id|ampat|Voici les îles de Raja Ampat.|These are the Raja Ampat islands.|Ini pulau-pulau Raja Ampat.|Estas son las islas Raja Ampat.
es|sagrada|Voici la Sagrada Familia, à Barcelone.|This is the Sagrada Familia, in Barcelona.|Ini Sagrada Familia, di Barcelona.|Esta es la Sagrada Familia, en Barcelona.
es|alhambra|Voici le palais de l'Alhambra.|This is the Alhambra palace.|Ini istana Alhambra.|Este es el palacio de la Alhambra.
es|moulins|Voici de vieux moulins à vent.|These are old windmills.|Ini kincir angin tua.|Estos son viejos molinos de viento.
es|sevilla|Voici la place d'Espagne, à Séville.|This is the Plaza de España, in Seville.|Ini Plaza de España, di Sevilla.|Esta es la Plaza de España, en Sevilla.
gb|bigben|Voici Big Ben, la grande horloge de Londres.|This is Big Ben, the big clock in London.|Ini Big Ben, jam besar di London.|Este es el Big Ben, el gran reloj de Londres.
gb|towerbridge|Voici le pont de Londres. Il s'ouvre pour les bateaux !|This is Tower Bridge. It opens for boats!|Ini Tower Bridge. Jembatannya terbuka untuk kapal!|Este es el puente de la Torre. ¡Se abre para los barcos!
gb|bus|Voici un bus rouge à deux étages.|This is a red double-decker bus.|Ini bus merah bertingkat dua.|Este es un autobús rojo de dos pisos.
gb|stonehenge|Voici les grandes pierres de Stonehenge.|These are the big stones of Stonehenge.|Ini batu-batu besar Stonehenge.|Estas son las grandes piedras de Stonehenge.
us|liberty|Voici la statue de la Liberté, à New York.|This is the Statue of Liberty, in New York.|Ini Patung Liberty, di New York.|Esta es la Estatua de la Libertad, en Nueva York.
us|canyon|Voici le Grand Canyon.|This is the Grand Canyon.|Ini Grand Canyon.|Este es el Gran Cañón.
us|goldengate|Voici le grand pont rouge de San Francisco.|This is the big red bridge of San Francisco.|Ini jembatan merah besar di San Francisco.|Este es el gran puente rojo de San Francisco.
us|yellowstone|Voici une source chaude de toutes les couleurs.|This is a hot spring of many colours.|Ini mata air panas berwarna-warni.|Esta es una fuente termal de muchos colores.'''
def rows(t): return [l.split('|') for l in t.strip().split('\n')]
def clips2(l):
    k=LG.index(l); c={f'n_{n}':t for n,t in BIG[l].items()}
    for h in range(1,13): c[f't_{h}']=H12[l][h]
    for r in rows(PHR): c[f's_{r[0]}']=r[2+k]
    for p,n in PAYS.items(): c['y_'+p]=n[k]
    for r in rows(LIEUX): c['y_'+r[1]]=r[2+k]
    return c
