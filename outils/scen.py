# Les quatre personnages indonésiens : ce qu'ils disent (indonésien / français) et leurs histoires
CH={ # répliques courantes
'shabila':{'moi':("Halo! Aku Shabila. Ayo kita bermain!","Coucou ! Moi, c'est Shabila. Viens jouer !"),'b1':("Pintar sekali!","Très bien !"),'b2':("Ya, betul!","Oui, c'est ça !"),'b3':("Bagus sekali!","Super !"),'e1':("Hampir! Coba lagi.","Presque ! Essaie encore."),'e2':("Bukan itu. Coba lagi, ya!","Pas celui-là. Essaie encore !")},
'fira':{'moi':("Hai hai! Aku Fira! Aku suka musik!","Salut salut ! Moi, c'est Fira ! J'adore la musique !"),'b1':("Keren banget!","Trop fort !"),'b2':("Mantap!","Génial !"),'b3':("Asyik, betul!","Youpi, c'est ça !"),'e1':("Ups! Coba lagi, yuk!","Oups ! Allez, on réessaie !"),'e2':("Belum tepat. Ayo, coba lagi!","Pas encore. Allez, encore une fois !")},
'nena':{'moi':("Halo, sayang. Aku Nena. Aku suka memasak.","Bonjour, mon cœur. Moi, c'est Nena. J'aime faire la cuisine."),'b1':("Anak pintar!","Comme tu es intelligente !"),'b2':("Wah, hebat sekali, sayang!","Oh, bravo mon cœur !"),'b3':("Betul, sayang!","C'est ça, mon cœur !"),'e1':("Pelan-pelan saja. Coba lagi.","Tout doucement. Essaie encore."),'e2':("Tidak apa-apa, coba lagi.","Ce n'est pas grave, essaie encore.")},
'doudou':{'moi':("Halo! Aku Doudou! Peluk aku!","Coucou ! Moi, c'est Doudou ! Fais-moi un câlin !"),'b1':("Hore!","Hourra !"),'b2':("Asyik! Asyik!","Youpi ! Youpi !"),'b3':("Kamu hebat!","Tu es trop forte !"),'e1':("Oh oh! Coba lagi!","Oh oh ! Essaie encore !"),'e2':("Hihi, bukan itu!","Hi hi, pas celui-là !")},
}
CH['mathieu']={'moi':("Halo! Aku Mathieu. Aku mengajar bahasa Prancis.","Bonjour ! Moi, c'est Mathieu. Je t'apprends le français !"),'b1':("Hebat!","Bravo !"),'b2':("Ya, betul!","Oui, exactement !"),'b3':("Bagus sekali!","Très très bien !"),'e1':("Hampir! Coba lagi.","Presque ! Réessaie."),'e2':("Tidak apa-apa. Dengarkan lagi.","Pas grave. Écoute encore.")}
CH['nena']['b1']=("Anak pintar!","Quel enfant malin !"); CH['doudou']['b3']=("Kamu hebat!","Tu es super !")
# étapes : say(qui,pose,id,fr) pick(qui,id,fr,cible,choix) count(qui,id,fr,objet,n) rub(qui,id,fr,objet) bg(décor) pos(id,fr,objet,position,choix) face(id,fr,humeur) simon(n) breathe
def say(w,p,i,f): return {'t':'say','w':w,'p':p,'id':i,'fr':f}
def pick(w,i,f,k,o): return {'t':'pick','w':w,'id':i,'fr':f,'k':k,'o':[k]+o.split()}
def count(w,i,f,k,n): return {'t':'count','w':w,'id':i,'fr':f,'k':k,'n':n}
def rub(w,i,f,k): return {'t':'rub','w':w,'id':i,'fr':f,'k':k}
def pos(i,f,o,p,c): return {'t':'pos','w':'shabila','id':i,'fr':f,'o':o,'p':p,'c':c.split()}
def face(i,f,m): return {'t':'face','w':'doudou','id':i,'fr':f,'m':m}
bg=lambda b:{'t':'bg','b':b}
ST=[
('pasar','shabila','🛒','Au marché','marche','🧺',[
 say('shabila','coucou',"Halo! Ayo kita pergi ke pasar!","Coucou ! Viens, on va au marché !"),
 say('shabila','repos',"Aku mau membuat es buah. Aku butuh banyak buah!","Je veux faire un dessert aux fruits. Il me faut beaucoup de fruits !"),
 pick('shabila',"Tolong ambilkan mangga.","Passe-moi la mangue, s'il te plaît.",'mangue','fraise citron'),
 pick('shabila',"Aku juga mau pisang.","Je veux aussi une banane.",'banane','pomme raisin'),
 pick('shabila',"Di mana nanas?","Où est l'ananas ?",'ananas','mangue coco tomate'),
 pick('shabila',"Sekarang, semangka!","Et maintenant, la pastèque !",'pasteque','orange banane citron'),
 count('shabila',"Ambil tiga jeruk, ya!","Prends trois oranges !",'orange',3),
 say('shabila','joie',"Hore! Keranjangnya penuh!","Hourra ! Le panier est plein !"),
 say('shabila','coucou',"Terima kasih sudah membantu aku!","Merci de m'avoir aidée !")]),
('nasgor','nena','🍳','Le riz sauté','cuisine','🍳',[
 say('nena','coucou',"Halo, sayang! Nena mau memasak nasi goreng.","Bonjour, mon cœur ! Nena va cuisiner du riz sauté."),
 say('nena','repos',"Kamu mau membantu Nena?","Tu veux aider Nena ?"),
 pick('nena',"Pertama, nasi.","D'abord, le riz.",'riz','pain lait'),
 count('nena',"Lalu, dua telur.","Ensuite, deux œufs.",'oeuf',2),
 pick('nena',"Kita butuh wortel.","Il nous faut une carotte.",'carotte','fromage gateau'),
 pick('nena',"Sekarang, tomat.","Maintenant, une tomate.",'tomate','miel chocolat carotte'),
 rub('nena',"Aduk, aduk, aduk!","On mélange, on mélange !",'🍳'),
 say('nena','joie',"Hmm, enak sekali!","Mmm, c'est délicieux !"),
 pick('nena',"Aku haus. Mana airnya?","J'ai soif. Où est l'eau ?",'eau','soupe nouilles glace'),
 say('nena','victoire',"Selamat makan!","Bon appétit !")]),
('pantai','fira','🏖','À la plage','village','🎒',[
 say('fira','coucou',"Hai! Hari ini kita ke pantai!","Salut ! Aujourd'hui, on va à la plage !"),
 say('fira','repos',"Bantu aku mengisi tas, ya!","Aide-moi à remplir le sac !"),
 pick('fira',"Panas sekali! Aku butuh topi.","Il fait très chaud ! Il me faut un chapeau.",'chapeau','manteau livre'),
 pick('fira',"Mana kacamataku?","Où sont mes lunettes ?",'lunettes','chaussettes cle'),
 pick('fira',"Kita bawa bola, yuk!","On emporte le ballon !",'ballon','chaise robe telephone'),
 bg('plage'),
 say('fira','joie',"Lihat! Laut!","Regarde ! La mer !"),
 pick('fira',"Cari perahu!","Trouve le bateau !",'bateau','voiture velo bus'),
 count('fira',"Sentuh empat ikan!","Touche quatre poissons !",'poisson',4),
 say('fira','victoire',"Asyik! Seru sekali!","Génial ! C'était trop bien !")]),
('kebun','nena','🐔','Les animaux ont faim','prairie','🌾',[
 say('nena','coucou',"Selamat pagi, sayang! Hewan-hewan Nena lapar.","Bonjour, mon cœur ! Les animaux de Nena ont faim."),
 pick('nena',"Beri makan ayam.","Donne à manger à la poule.",'poule','chat vache'),
 pick('nena',"Sekarang, beri makan bebek.","Maintenant, donne à manger au canard.",'canard','poule cheval'),
 pick('nena',"Di mana sapi?","Où est la vache ?",'vache','cochon mouton canard'),
 pick('nena',"Aku melihat kelinci!","Je vois un lapin !",'lapin','chien singe chat'),
 pick('nena',"Kelinci suka wortel. Mana wortelnya?","Le lapin aime les carottes. Où est la carotte ?",'carotte','banane oeuf pain'),
 count('nena',"Ambil lima telur.","Ramasse cinq œufs.",'oeuf',5),
 say('nena','joie',"Wah, kamu rajin sekali!","Oh, comme tu travailles bien !")]),
('baju','shabila','🧥','Il pleut !','village','🧳',[
 say('shabila','coucou',"Ayo kita jalan-jalan!","Allez, on va se promener !"),
 say('shabila','surprise',"Oh! Di luar hujan!","Oh ! Dehors, il pleut !"),
 pick('shabila',"Kita butuh jaket.","Il nous faut un manteau.",'manteau','lunettes robe'),
 pick('shabila',"Lalu, kaus kaki.","Ensuite, les chaussettes.",'chaussettes','chapeau pantalon'),
 pick('shabila',"Sekarang, sepatu!","Et maintenant, les chaussures !",'chaussure','teeshirt chaussettes manteau'),
 say('shabila','joie',"Hujannya berhenti!","La pluie s'arrête !"),
 pick('shabila',"Lihat ke langit! Mana pelangi?","Regarde le ciel ! Où est l'arc-en-ciel ?",'arcenciel','nuage lune neige'),
 pick('shabila',"Dan mana matahari?","Et où est le soleil ?",'soleil','etoile pluie nuage'),
 say('shabila','victoire',"Indah sekali!","Que c'est beau !")]),
('umpet','shabila','🙈','Cache-cache','prairie','',[
 say('shabila','coucou',"Kita main petak umpet!","On joue à cache-cache !"),
 say('doudou','joie',"Hihi! Cari aku!","Hi hi ! Cherche-moi !"),
 pos("Doudou di atas kursi!","Doudou est sur la chaise !",'chaise','atas','atas bawah'),
 pos("Doudou di bawah kursi!","Doudou est sous la chaise !",'chaise','bawah','atas bawah depan'),
 pos("Doudou di belakang pohon!","Doudou est derrière l'arbre !",'arbre','belakang','belakang depan atas'),
 pos("Doudou di depan pohon!","Doudou est devant l'arbre !",'arbre','depan','belakang depan atas'),
 pos("Doudou di dalam kotak!","Doudou est dans la boîte !",'kotak','dalam','dalam depan atas'),
 say('doudou','victoire',"Ketemu! Main lagi, yuk!","Trouvé ! On recommence ?")]),
('rasa','doudou','😊','Les émotions','jungle','',[
 say('doudou','coucou',"Lihat wajahku!","Regarde mon visage !"),
 face("Aku senang! Mana yang senang?","Je suis content ! Où est le visage content ?",'senang'),
 face("Aku sedih. Mana yang sedih?","Je suis triste. Où est le visage triste ?",'sedih'),
 rub('doudou',"Peluk aku, ya?","Tu me fais un câlin ?",'doudou'),
 say('doudou','joie',"Terima kasih! Sekarang aku senang!","Merci ! Maintenant, je suis content !"),
 face("Grrr! Aku marah! Mana yang marah?","Grrr ! Je suis en colère ! Où est le visage en colère ?",'marah'),
 {'t':'breathe','w':'doudou','id':"Tarik napas. Hembuskan.","fr":"On inspire. On souffle."},
 face("Oh! Aku kaget! Mana yang kaget?","Oh ! Je suis surpris ! Où est le visage surpris ?",'kaget'),
 say('doudou','victoire',"Semua perasaan itu boleh!","On a le droit d'avoir toutes les émotions !")]),
('gong','fira','🥁','Fais comme moi','concert','',[
 say('fira','coucou',"Kita main musik! Ikuti aku!","On fait de la musique ! Fais comme moi !"),
 {'t':'simon','w':'fira','n':2,'id':"Sekarang giliranmu!",'fr':"À toi maintenant !"},{'t':'simon','w':'fira','n':3},{'t':'simon','w':'fira','n':4},
 say('fira','victoire',"Kamu jago main musik!","Tu joues super bien !")]),
('tidur','doudou','🌙','Bonne nuit Doudou','atelier','🛏',[
 say('doudou','defaite',"Hoaam! Aku mengantuk.","Aaah ! J'ai sommeil."),
 pick('doudou',"Di mana tempat tidurku?","Où est mon lit ?",'lit','chaise porte'),
 pick('doudou',"Aku mau minum susu.","Je veux boire du lait.",'lait','oeuf glace'),
 pick('doudou',"Bacakan buku, ya?","Tu me lis un livre ?",'livre','ballon crayon cle'),
 bg('nuit'),
 pick('doudou',"Lihat ke langit! Mana bulan?","Regarde le ciel ! Où est la lune ?",'lune','soleil nuage arcenciel'),
 count('doudou',"Hitung tiga bintang.","Compte trois étoiles.",'etoile',3),
 rub('doudou',"Peluk aku, ya?","Tu me fais un câlin ?",'doudou'),
 say('doudou','defaite',"Selamat malam! Aku sayang kamu.","Bonne nuit ! Je t'aime.")]),
('ultah','shabila','🎂',"L'anniversaire",'village','🎁',[
 say('shabila','joie',"Hari ini ulang tahun Doudou!","Aujourd'hui, c'est l'anniversaire de Doudou !"),
 pick('nena',"Nena membuat kue. Mana kuenya?","Nena a fait un gâteau. Où est le gâteau ?",'gateau','pain soupe'),
 pick('fira',"Kita butuh balon!","Il nous faut un ballon de fête !",'balon','ballon pomme'),
 pick('shabila',"Aku membawa hadiah. Mana hadiahnya?","J'ai apporté un cadeau. Où est le cadeau ?",'cadeau','livre kotak chapeau'),
 count('nena',"Pasang empat lilin.","Mets quatre bougies.",'lilin',4),
 {'t':'blow','w':'doudou','id':"Satu, dua, tiga, tiup!",'fr':"Un, deux, trois, souffle !"},
 say('fira','victoire',"Selamat ulang tahun!","Joyeux anniversaire !"),
 say('doudou','joie',"Terima kasih! Aku senang sekali!","Merci ! Je suis tellement content !")]),
]
def move(p,i,f,n=5): return {'t':'move','w':'fira','p':p,'id':i,'fr':f,'n':n}
ST.append(('gerak','fira','🤸','On bouge !','concert','',[
 say('fira','coucou',"Ayo bergerak bersamaku!","Viens bouger avec moi !"),
 move('joie',"Lompat tiga kali!","Saute trois fois !"),move('coucou',"Tepuk tangan!","Tape dans tes mains !"),move('victoire',"Angkat tanganmu!","Lève les bras !"),
 move('joie',"Ayo berputar!","Tourne sur toi-même !"),move('defaite',"Sentuh kakimu!","Touche tes pieds !"),move('fachee',"Diam seperti patung!","Immobile comme une statue !"),move('victoire',"Ayo menari!","On danse !",9),
 say('fira','victoire',"Hebat! Kamu kuat sekali!","Bravo ! Tu as plein d'énergie !")]))
M='mathieu'
ST+=[
('ecole',M,'🏫',"À l'école",'ecole','🎒',[
 say(M,'coucou',"Halo! Selamat datang di sekolah!","Bonjour ! Bienvenue à l'école !"),
 say(M,'repos',"Kita siapkan tasmu.","On prépare ton cartable."),
 pick(M,"Ambil buku.","Prends le livre.",'livre','chaussure pomme'),
 pick(M,"Sekarang, pensil.","Maintenant, le crayon.",'crayon','cle fleur'),
 count(M,"Ambil tiga apel untuk camilan.","Prends trois pommes pour le goûter.",'pomme',3),
 pick(M,"Duduk! Mana kursinya?","Assieds-toi ! Où est la chaise ?",'chaise','lit porte ballon'),
 pick(M,"Buka pintunya!","Ouvre la porte !",'porte','chaise livre telephone'),
 say(M,'victoire',"Kamu siap untuk sekolah!","Te voilà en route pour l'école !")]),
('petitdej',M,'🥐','Le petit déjeuner','cuisine','🍽',[
 say(M,'coucou',"Selamat pagi! Ayo sarapan!","Bonjour ! C'est l'heure du petit déjeuner !"),
 pick(M,"Aku mau roti, tolong.","Je voudrais du pain, s'il te plaît.",'pain','riz soupe'),
 pick(M,"Dengan madu!","Avec du miel !",'miel','fromage tomate'),
 pick(M,"Aku haus. Aku mau susu.","J'ai soif. Je voudrais du lait.",'lait','eau glace'),
 count(M,"Dan dua stroberi.","Et deux fraises.",'fraise',2),
 pick(M,"Aku suka cokelat! Mana cokelatnya?","J'adore le chocolat ! Où est le chocolat ?",'chocolat','gateau oeuf miel'),
 say(M,'joie',"Enak sekali! Terima kasih!","C'est délicieux ! Merci beaucoup !")]),
('polis',M,'💬','Les mots magiques','ecole','',[
 say(M,'coucou',"Ada kata-kata ajaib!","Il y a des mots magiques !"),
 pick(M,"Pagi hari, kita bilang: bonjour!","Le matin, on dit : bonjour !",'bonjour','aurevoir bonnenuit'),
 pick(M,"Kalau mau meminta, kita bilang: s'il te plaît!","Pour demander, on dit : s'il te plaît !",'stp','non pardon'),
 pick(M,"Kalau dapat hadiah, kita bilang: merci!","Quand on reçoit un cadeau, on dit : merci !",'merci','non bonjour'),
 pick(M,"Kalau menabrak teman, kita bilang: pardon!","Quand on bouscule un copain, on dit : pardon !",'pardon','bravo oui merci'),
 pick(M,"Malam hari, kita bilang: bonne nuit!","Le soir, on dit : bonne nuit !",'bonnenuit','bonjour stp merci'),
 say(M,'victoire',"Kamu sangat sopan!","Quelle politesse !")]),
('peintre',M,'🎨','Le peintre','atelier','🎨',[
 say(M,'coucou',"Aku mau melukis. Aku butuh warna!","Je veux peindre un tableau. J'ai besoin de couleurs !"),
 pick(M,"Untuk matahari, warna kuning!","Pour le soleil, du jaune !",'jaune','bleu noir'),
 pick(M,"Untuk laut, warna biru!","Pour la mer, du bleu !",'bleu','rouge jaune'),
 pick(M,"Untuk pohon, warna hijau!","Pour l'arbre, du vert !",'vert','violet rose bleu'),
 pick(M,"Untuk apel, warna merah!","Pour la pomme, du rouge !",'rouge','vert orange_c marron'),
 pick(M,"Dan untuk bunga, warna merah muda!","Et pour la fleur, du rose !",'rose','noir jaune blanc'),
 say(M,'victoire',"Lukisan kita indah sekali!","Notre tableau est magnifique !")]),
]
MOOD={'senang':('senang','content','contente'),'sedih':('sedih','triste','triste'),'marah':('marah','en colère','colere'),'kaget':('kaget','surpris','surprise')}
POSW={'atas':('di atas','sur'),'bawah':('di bawah','sous'),'belakang':('di belakang','derrière'),'depan':('di depan','devant'),'dalam':('di dalam','dans')}

TI={'ecole':'Di sekolah','petitdej':'Sarapan','polis':'Kata ajaib','peintre':'Pelukis','pasar':'Ke pasar','nasgor':'Nasi goreng','pantai':'Ke pantai','kebun':'Hewan lapar','baju':'Hujan!','umpet':'Petak umpet','rasa':'Perasaan','gong':'Ikuti aku','tidur':'Selamat tidur','ultah':'Ulang tahun','gerak':'Ayo bergerak'}
