CREATE TABLE emotion_category (
                                  id SERIAL PRIMARY KEY,
                                  name VARCHAR(100) NOT NULL
);

CREATE TABLE emotion (
                         id SERIAL PRIMARY KEY,
                         name VARCHAR(100) NOT NULL,
                         emoji VARCHAR(10),
                         category_id INT,
                         CONSTRAINT fk_emotion_category
                             FOREIGN KEY (category_id)
                                 REFERENCES emotion_category(id)
                                 ON DELETE SET NULL
);

CREATE TABLE event (
                       id SERIAL PRIMARY KEY,

                       name VARCHAR(255) NOT NULL,
                       description VARCHAR(1000),
                       address VARCHAR(255),

                       district VARCHAR(100),

                       emotion_id INT,

                       date TIMESTAMP,
                       start_time TIMESTAMP,
                       end_time TIMESTAMP,

                       people_count VARCHAR(50),
                       age_limit VARCHAR(50),
                       duration VARCHAR(50),
                       environment VARCHAR(50),

                       is_paid BOOLEAN,

                       image_url VARCHAR(500),

                       CONSTRAINT fk_event_emotion
                           FOREIGN KEY (emotion_id)
                               REFERENCES emotion(id)
);
CREATE TABLE app_user (
                          id SERIAL PRIMARY KEY,

                          email VARCHAR(255) NOT NULL UNIQUE,
                          password VARCHAR(255) NOT NULL,

                          first_name VARCHAR(100),
                          last_name VARCHAR(100),

                          is_verified BOOLEAN DEFAULT FALSE,

                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE favorite_activity (
                                   id SERIAL PRIMARY KEY,
                                   user_id INT NOT NULL,
                                   event_id INT NOT NULL,
                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                   CONSTRAINT fk_favorite_activity_user
                                       FOREIGN KEY (user_id)
                                           REFERENCES app_user(id)
                                           ON DELETE CASCADE,
                                   CONSTRAINT fk_favorite_activity_event
                                       FOREIGN KEY (event_id)
                                           REFERENCES event(id)
                                           ON DELETE CASCADE,
                                   CONSTRAINT uq_favorite_activity_user_event
                                       UNIQUE (user_id, event_id)
);

CREATE TABLE rating (
                        id SERIAL PRIMARY KEY,
                        user_id INT,
                        event_id INT NOT NULL,
                        is_positive BOOLEAN NOT NULL,
                        ip_address VARCHAR(64),
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        CONSTRAINT fk_rating_user
                            FOREIGN KEY (user_id)
                                REFERENCES app_user(id)
                                ON DELETE SET NULL,
                        CONSTRAINT fk_rating_event
                            FOREIGN KEY (event_id)
                                REFERENCES event(id)
                                ON DELETE CASCADE,
                        CONSTRAINT uq_rating_user_event
                            UNIQUE (user_id, event_id),
                        CONSTRAINT uq_rating_ip_event
                            UNIQUE (ip_address, event_id)
);

-- Categories
INSERT INTO emotion_category (name) VALUES
                                        ('Ramybė ir poilsis'),
                                        ('Aktyvus sportas'),
                                        ('Ryšys ir artumas'),
                                        ('Kūryba ir įkvėpimas'),
                                        ('Prasiblaškymas ir džiaugsmas');

-- Emotions

-- Ramybė
INSERT INTO emotion (name, emoji, category_id) VALUES
                                                   ('Ramus', '😌', 1),
                                                   ('Atsipalaidavęs', '🧘🏼‍♀️', 1),
                                                   ('Jaukumas', '🏡', 1),
                                                   ('Lėtumas', '🐢', 1),
                                                   ('Atsijungimas nuo rutinos', '🏞️', 1);

-- Sportas
INSERT INTO emotion (name, emoji, category_id) VALUES
                                                   ('Energija', '⚡', 2),
                                                   ('Adrenalinas', '🏄‍♂️', 2),
                                                   ('Iššūkis', '💪', 2),
                                                   ('Judėjimas', '🏃‍♂️', 2),
                                                   ('Konkurencija', '🥇', 2);

-- Ryšys
INSERT INTO emotion (name, emoji, category_id) VALUES
                                                   ('Bendrystė', '👥', 3),
                                                   ('Meilė', '💖', 3),
                                                   ('Romantika', '👩‍❤️‍💋‍👨', 3),
                                                   ('Pažintys', '🤝', 3),
                                                   ('Šeimos laikas', '👨‍👩‍👦‍👦', 3);

-- Kūryba
INSERT INTO emotion (name, emoji, category_id) VALUES
                                                   ('Įkvėpimas', '✨', 4),
                                                   ('Kūrybiškumas', '🎨', 4),
                                                   ('Smalsumas', '🔍', 4),
                                                   ('Vaizduotė', '🌈', 4);

-- Džiaugsmas
INSERT INTO emotion (name, emoji, category_id) VALUES
                                                   ('Linksmybės', '🥳', 5),
                                                   ('Juokas', '😂', 5),
                                                   ('Pramoga', '🎢', 5),
                                                   ('Laisvumas', '🕺', 5),
                                                   ('Geros emocijos', '😊', 5),
                                                   ('Nuotykis', '🎒', 5);

-- Events seed
INSERT INTO event (
    id,
    name,
    description,
    address,
    district,
    emotion_id,
    date,
    start_time,
    end_time,
    people_count,
    age_limit,
    duration,
    environment,
    is_paid,
    image_url
) VALUES
(1, 'City Wave banglenčių pramoga', 'Dirbtinės bangos pramoga aktyviam laisvalaikiui ir banglenčių išbandymui mieste.', 'Ukmergės g. pramogų zona, Vilnius', 'Naujamiestis', 7, '2026-05-03 00:00:00', '2026-05-03 18:00:00', '2026-05-03 19:00:00', 'dviese', 'paaugliams', '1-3', 'vidus', TRUE, 'p1.webp'),
(2, 'Virtualios realybės pramogos', 'Interaktyvi virtualios realybės patirtis draugams, poroms ar mažoms grupėms.', 'Vokiečių g. 8, Vilnius', 'Senamiestis', 22, '2026-05-04 00:00:00', '2026-05-04 17:00:00', '2026-05-04 18:00:00', 'dviese', 'paaugliams', 'iki 1', 'vidus', TRUE, 'p2.png'),
(3, 'Laipiojimas Montis Magia', 'Laipiojimo salė su skirtingo sudėtingumo trasomis pradedantiesiems ir pažengusiems.', 'Kauno g. 34, Vilnius', 'Naujamiestis', 8, '2026-05-05 00:00:00', '2026-05-05 19:00:00', '2026-05-05 21:00:00', 'dviese', 'paaugliams', '1-3', 'vidus', TRUE, 'p3.jpg'),
(4, 'Plaukimas baidarėmis Nerimi', 'Pasiplaukiojimas Nerimi per miestą aktyviam ir vaizdingam laisvalaikiui.', 'Neries krantinė ties Žirmūnų tiltu, Vilnius', 'Žirmūnai', 25, '2026-05-06 00:00:00', '2026-05-06 17:30:00', '2026-05-06 19:30:00', 'dviese', 'paaugliams', '1-3', 'laukas', TRUE, 'p4.jpg'),
(5, 'Wakeboardingas prie Vilniaus', 'Vandens pramoga mėgstantiems greitį, balansą ir iššūkį.', 'Žalieji ežerai, Vilnius', 'Verkių seniūnija', 7, '2026-05-07 00:00:00', '2026-05-07 16:00:00', '2026-05-07 18:00:00', 'vienas', 'suaugusiems', '1-3', 'laukas', TRUE, 'p5.jpg'),
(6, 'Vandens parkų pramogos', 'Poilsis baseinuose ir vandens atrakcionuose visai šeimai.', 'Erfurto g. 13, Vilnius', 'Lazdynai', 20, '2026-05-08 00:00:00', '2026-05-08 14:00:00', '2026-05-08 18:00:00', '3-5 žmonių', 'vaikams', '3+', 'vidus', TRUE, 'p6.jpg'),
(7, 'Vilniaus pažinimas upe', 'Miesto panorama ir ramesnė pažintinė išvyka vandeniu per Vilniaus centrą.', 'Karaliaus Mindaugo tilto prieplauka, Vilnius', 'Senamiestis', 1, '2026-05-09 00:00:00', '2026-05-09 19:00:00', '2026-05-09 20:30:00', 'dviese', 'suaugusiems', '1-3', 'laukas', TRUE, 'p7.jpg'),
(8, 'Pasivažinėjimas dviračiu po Vilnių', 'Pažintinis maršrutas dviračiu per miesto centrą ir žaliąsias erdves.', 'Vingio parko prieigos, Vilnius', 'Žvėrynas', 9, '2026-05-10 00:00:00', '2026-05-10 11:00:00', '2026-05-10 13:00:00', 'dviese', 'paaugliams', '1-3', 'laukas', TRUE, 'p8.jpg'),
(9, 'Gamtos maršrutai aplink Vilnių', 'Pasivaikščiojimo takai ir pažintiniai maršrutai gamtoje miesto pakraštyje.', 'Verkių regioninio parko takai, Vilnius', 'Verkių seniūnija', 5, '2026-05-11 00:00:00', '2026-05-11 10:00:00', '2026-05-11 13:00:00', 'dviese', 'suaugusiems', '3+', 'laukas', FALSE, 'p9.jpg'),
(10, 'Nemokama ekskursija pėsčiomis', 'Pažintinė ekskursija po Vilniaus centrą su miesto istorijos akcentais.', 'Rotušės aikštė, Vilnius', 'Senamiestis', 18, '2026-05-12 00:00:00', '2026-05-12 11:00:00', '2026-05-12 13:00:00', '5 ir daugiau žmonių', 'suaugusiems', '1-3', 'laukas', FALSE, 'p10.webp'),
(11, 'SPA procedūra', 'Atsipalaidavimo procedūros ir poilsio ritualai savaitgalio arba vakaro poilsiui.', 'Konstitucijos pr. 20, Vilnius', 'Šnipiškės', 2, '2026-05-13 00:00:00', '2026-05-13 18:00:00', '2026-05-13 20:00:00', 'vienas', 'suaugusiems', '1-3', 'vidus', TRUE, 'p11.jpeg'),
(12, 'Karinių fortifikacijų tyrinėjimas', 'Istorinis pažintinis maršrutas po miesto gynybinio paveldo vietas.', 'Subačiaus g. 18, Vilnius', 'Rasos', 18, '2026-05-14 00:00:00', '2026-05-14 13:00:00', '2026-05-14 15:00:00', 'dviese', 'suaugusiems', '1-3', 'laukas', TRUE, 'p12.jpg'),
(13, 'Kerlingas', 'Komandinė ledo sporto pramoga draugams ar kolegoms.', 'S. Nėries g. 45, Vilnius', 'Fabijoniškės', 11, '2026-05-15 00:00:00', '2026-05-15 19:00:00', '2026-05-15 21:00:00', '3-5 žmonių', 'suaugusiems', '1-3', 'vidus', TRUE, 'p13.jpg'),
(14, 'Tradicinė pirtis', 'Lietuviškos pirties poilsio ritualas su šiluma ir atsipalaidavimu.', 'Antakalnio g. 59, Vilnius', 'Antakalnis', 3, '2026-05-16 00:00:00', '2026-05-16 18:30:00', '2026-05-16 21:00:00', 'dviese', 'suaugusiems', '1-3', 'vidus', TRUE, 'p14.jpg'),
(15, 'Šakočio kepimo edukacija', 'Kulinarinė edukacija apie tradicinio lietuviško šakočio gamybą.', 'Pilies g. 12, Vilnius', 'Senamiestis', 17, '2026-05-17 00:00:00', '2026-05-17 12:00:00', '2026-05-17 14:00:00', '3-5 žmonių', 'paaugliams', '1-3', 'vidus', TRUE, 'p15.jpg'),
(16, 'Tradicinis lietuviškas vakaras', 'Vakaro programa su tradicine virtuve, muzika ir kultūriniais elementais.', 'Didžioji g. 23, Vilnius', 'Senamiestis', 11, '2026-05-18 00:00:00', '2026-05-18 19:00:00', '2026-05-18 22:00:00', '5 ir daugiau žmonių', 'suaugusiems', '1-3', 'vidus', TRUE, 'p16.webp'),
(17, 'Šokolado pažinimo veikla', 'Saldi edukacija apie šokolado gamybą, ragavimą ir kūrybišką dekoravimą.', 'Stiklių g. 4, Vilnius', 'Senamiestis', 19, '2026-05-19 00:00:00', '2026-05-19 17:00:00', '2026-05-19 18:30:00', 'dviese', 'paaugliams', '1-3', 'vidus', TRUE, 'p17.jpeg'),
(18, 'Lietuviškų gėrimų degustacija', 'Pažintinė degustacija su vietiniais gėrimais ir jų istorijomis.', 'Vilniaus g. 18, Vilnius', 'Senamiestis', 24, '2026-05-20 00:00:00', '2026-05-20 19:30:00', '2026-05-20 21:00:00', 'dviese', 'suaugusiems', '1-3', 'vidus', TRUE, 'p18.jpg'),
(19, 'Skrydis oro balionu virš Vilniaus', 'Išskirtinė miesto panorama iš oro ir įsimintina patirtis.', 'Ozo g. 14, Vilnius', 'Šnipiškės', 16, '2026-05-21 00:00:00', '2026-05-21 05:30:00', '2026-05-21 08:00:00', '3-5 žmonių', 'suaugusiems', '1-3', 'laukas', TRUE, 'p19.jpg'),
(20, 'Virvių parkas', 'Nuotykių trasa medžiuose su kliūtimis ir nusileidimais.', 'Antakalnio miško parkas, Vilnius', 'Antakalnis', 8, '2026-05-22 00:00:00', '2026-05-22 15:00:00', '2026-05-22 17:00:00', 'dviese', 'paaugliams', '1-3', 'laukas', TRUE, 'p20.jpg'),
(21, 'Golfo pramoga', 'Laisvalaikio žaidimas lauke pradedantiesiems ir pažengusiems.', 'Perkūnkiemio g. sporto zona, Vilnius', 'Pašilaičiai', 23, '2026-05-23 00:00:00', '2026-05-23 13:00:00', '2026-05-23 16:00:00', 'dviese', 'suaugusiems', '3+', 'laukas', TRUE, 'p21.jpeg'),
(22, 'Tinklinio aikštelės pramoga', 'Komandinis lauko žaidimas miesto sporto aikštyne prie upės.', 'Upės g. sporto aikštynai, Vilnius', 'Šnipiškės', 11, '2026-05-24 00:00:00', '2026-05-24 16:00:00', '2026-05-24 18:00:00', '3-5 žmonių', 'paaugliams', '1-3', 'laukas', FALSE, 'p22.webp'),
(23, 'Elektrinių kartingų trasa', 'Greičio ir varžymosi pojūtis elektrinių kartingų trasoje.', 'Ateities g. 10, Vilnius', 'Pašilaičiai', 7, '2026-05-25 00:00:00', '2026-05-25 18:00:00', '2026-05-25 19:30:00', 'dviese', 'paaugliams', '1-3', 'vidus', TRUE, 'p23.jpg'),
(24, 'Lazerių žaidimai', 'Komandinis strateginis žaidimas tamsioje lazerių arenoje.', 'Justiniškių g. 91, Vilnius', 'Justiniškės', 20, '2026-05-26 00:00:00', '2026-05-26 17:30:00', '2026-05-26 19:00:00', '3-5 žmonių', 'paaugliams', '1-3', 'vidus', TRUE, 'p24.jpg'),
(25, 'Leičių slidinėjimo trasa', 'Žiemos sporto pramoga su inventoriaus nuoma ir pradedančiųjų trasomis.', 'M. Lietuvio g. 27, Vilnius', 'Pašilaičiai', 9, '2026-12-05 00:00:00', '2026-12-05 14:00:00', '2026-12-05 16:00:00', 'dviese', 'paaugliams', '1-3', 'laukas', TRUE, 'p25.jpg'),
(26, 'Žieminis Vilniaus pažinimas', 'Žiemiškas pasivaikščiojimas po miesto centrą ir šventines erdves.', 'Katedros aikštė, Vilnius', 'Senamiestis', 16, '2026-12-06 00:00:00', '2026-12-06 17:00:00', '2026-12-06 19:00:00', 'dviese', 'suaugusiems', '1-3', 'laukas', FALSE, 'p26.jpg'),
(27, 'Žygis pėsčiomis po Vilnių', 'Ilgesnis miesto pažinimo maršrutas su istorijos ir architektūros akcentais.', 'Aušros Vartų g. 1, Vilnius', 'Senamiestis', 18, '2026-05-27 00:00:00', '2026-05-27 10:00:00', '2026-05-27 14:00:00', '3-5 žmonių', 'suaugusiems', '3+', 'laukas', FALSE, 'p27.webp'),
(28, '100 km trasų išbandymas', 'Ilgesnis gamtinis maršrutas aktyviems žygeiviams ir gamtos mėgėjams.', 'Verkių regioninis parkas, Vilnius', 'Verkių seniūnija', 25, '2026-05-28 00:00:00', '2026-05-28 09:00:00', '2026-05-28 15:00:00', 'dviese', 'suaugusiems', '3+', 'laukas', FALSE, 'p28.jpg'),
(29, 'Bėgimas Neries pakrante', 'Lengvas arba vidutinio intensyvumo bėgimo maršrutas palei upę.', 'Neries krantinė, Vilnius', 'Žirmūnai', 9, '2026-05-29 00:00:00', '2026-05-29 07:00:00', '2026-05-29 08:00:00', 'vienas', 'suaugusiems', 'iki 1', 'laukas', FALSE, 'p29.jpg'),
(30, 'Bėgimas Vingio parke', 'Populiarus maršrutas tarp bėgikų žalioje miesto erdvėje.', 'Vingio parkas, Vilnius', 'Žvėrynas', 6, '2026-05-30 00:00:00', '2026-05-30 08:00:00', '2026-05-30 09:30:00', 'vienas', 'suaugusiems', '1-3', 'laukas', FALSE, 'p30.jpg'),
(31, 'Rytinis bėgimas Bernardinų sode', 'Lengvas rytinis prasibėgimas jaukioje miesto parko aplinkoje.', 'B. Radvilaitės g. 8A, Vilnius', 'Senamiestis', 1, '2026-05-31 00:00:00', '2026-05-31 08:30:00', '2026-05-31 09:30:00', 'vienas', 'suaugusiems', 'iki 1', 'laukas', FALSE, 'p31.jpg'),
(32, 'Trail running Verkiai parke', 'Miško bėgimo patirtis natūralioje aplinkoje su reljefo iššūkiais.', 'Verkių parkas, Vilnius', 'Verkių seniūnija', 8, '2026-06-01 00:00:00', '2026-06-01 18:00:00', '2026-06-01 20:00:00', 'vienas', 'suaugusiems', '1-3', 'laukas', FALSE, 'p32.jpg'),
(33, 'Lauko treniruokliai', 'Savarankiška treniruotė viešoje sporto zonoje po atviru dangumi.', 'L. Asanavičiūtės g. sporto aikštylė, Vilnius', 'Karoliniškės', 6, '2026-06-02 00:00:00', '2026-06-02 17:00:00', '2026-06-02 18:00:00', 'vienas', 'paaugliams', 'iki 1', 'laukas', FALSE, 'p33.jpg'),
(34, 'Sporto kompleksas prie Baltojo tilto', 'Atvira sporto ir laisvalaikio erdvė miesto centre įvairioms aktyvioms veikloms.', 'Upės g. 6, Vilnius', 'Šnipiškės', 11, '2026-06-03 00:00:00', '2026-06-03 16:00:00', '2026-06-03 19:00:00', '5 ir daugiau žmonių', 'paaugliams', '3+', 'laukas', FALSE, 'p34.jpg'),
(35, 'SUP meditacija upe', 'Rami aktyvi patirtis ant vandens su balanso ir atsipalaidavimo elementais.', 'Neries prieplauka, Vilnius', 'Žirmūnai', 2, '2026-06-04 00:00:00', '2026-06-04 19:00:00', '2026-06-04 20:30:00', 'dviese', 'suaugusiems', '1-3', 'laukas', TRUE, 'p35.jpg'),
(36, 'Dviračių turas su gidu', 'Pažintinis miesto turas dviračiais su gidu ir sustojimais lankytinose vietose.', 'Odminių g. 3, Vilnius', 'Senamiestis', 14, '2026-06-05 00:00:00', '2026-06-05 11:00:00', '2026-06-05 14:00:00', '3-5 žmonių', 'suaugusiems', '3+', 'laukas', TRUE, 'p36.jpg'),
(37, 'Zoopark lankymas', 'Šeimai pritaikyta gyvūnų pažinimo veikla uždaroje erdvėje.', 'Verkių g. 27, Vilnius', 'Šeškinė', 15, '2026-06-06 00:00:00', '2026-06-06 12:00:00', '2026-06-06 14:00:00', '3-5 žmonių', 'vaikams', '1-3', 'vidus', TRUE, 'p37.jpg'),
(38, 'Geležinkelių muziejus', 'Edukacinis apsilankymas muziejuje apie geležinkelių istoriją ir techniką.', 'Geležinkelio g. 16, Vilnius', 'Naujininkai', 18, '2026-06-07 00:00:00', '2026-06-07 11:00:00', '2026-06-07 13:00:00', 'dviese', 'vaikams', '1-3', 'vidus', TRUE, 'p38.webp'),
(39, 'Rail Park lauko ekspozicija', 'Geležinkelių technikos ir riedmenų pažinimas lauko ekspozicijoje.', 'Geležinkelio g. 16, Vilnius', 'Naujininkai', 19, '2026-06-08 00:00:00', '2026-06-08 13:00:00', '2026-06-08 14:30:00', 'dviese', 'vaikams', '1-3', 'laukas', TRUE, 'p39.jpg'),
(40, 'Energetikos ir technikos muziejus', 'Interaktyvus mokslo, technikos ir industrinio paveldo pažinimas.', 'Rinktinės g. 2, Vilnius', 'Šnipiškės', 18, '2026-06-09 00:00:00', '2026-06-09 12:00:00', '2026-06-09 14:00:00', 'dviese', 'vaikams', '1-3', 'vidus', TRUE, 'p40.webp'),
(41, 'Meškiukų muziejus', 'Jauki muziejinė veikla su žaislų kolekcijomis ir nostalgiška atmosfera.', 'Šiltadaržio g. 2, Vilnius', 'Senamiestis', 3, '2026-06-10 00:00:00', '2026-06-10 11:30:00', '2026-06-10 12:30:00', 'dviese', 'vaikams', 'iki 1', 'vidus', TRUE, 'p41.webp'),
(42, 'Pinigų muziejus', 'Pažintis su pinigų istorija, bankininkyste ir interaktyviais eksponatais.', 'Totorių g. 2/8, Vilnius', 'Senamiestis', 18, '2026-06-11 00:00:00', '2026-06-11 13:00:00', '2026-06-11 14:30:00', 'dviese', 'vaikams', '1-3', 'vidus', FALSE, 'p42.jpeg'),
(43, 'Žaislų muziejus', 'Šeimai skirta edukacinė veikla apie žaidimus ir žaislų istoriją.', 'Šiltadaržio g. 2, Vilnius', 'Senamiestis', 19, '2026-06-12 00:00:00', '2026-06-12 12:00:00', '2026-06-12 13:30:00', 'dviese', 'vaikams', '1-3', 'vidus', TRUE, 'p43.webp'),
(44, 'Vilniaus gynybinės sienos bastėja', 'Istorinis objektas su ekspozicija ir požeminėmis erdvėmis miesto gynybos tema.', 'Bokšto g. 20, Vilnius', 'Rasos', 18, '2026-06-13 00:00:00', '2026-06-13 14:00:00', '2026-06-13 15:30:00', 'dviese', 'paaugliams', '1-3', 'mišriai', TRUE, 'p44.jpg'),
(45, 'Batutų parkas', 'Aktyvi pramoga vaikams ir jaunimui su skirtingomis šokinėjimo zonomis.', 'Ozo g. 25, Vilnius', 'Šeškinė', 20, '2026-06-14 00:00:00', '2026-06-14 16:00:00', '2026-06-14 17:30:00', '3-5 žmonių', 'vaikams', '1-3', 'vidus', TRUE, 'p45.jpg'),
(46, 'Badmintono centras', 'Sportinė veikla poroms, draugams ar laisvalaikio sporto mėgėjams.', 'Ukmergės g. 220, Vilnius', 'Šeškinė', 9, '2026-06-15 00:00:00', '2026-06-15 18:00:00', '2026-06-15 19:30:00', 'dviese', 'paaugliams', '1-3', 'vidus', TRUE, 'p46.jpg'),
(47, 'Padelio arena', 'Šiuolaikinis rakečių sportas aktyviam laisvalaikiui su draugais.', 'Perkūnkiemio g. 5, Vilnius', 'Pašilaičiai', 10, '2026-06-16 00:00:00', '2026-06-16 19:00:00', '2026-06-16 20:30:00', 'dviese', 'suaugusiems', '1-3', 'vidus', TRUE, 'p47.jpg'),
(48, 'Regioninių parkų lankytojų centras', 'Gamtos pažinimo veikla su ekspozicijomis ir informacija apie regioninius parkus.', 'Žaliųjų Ežerų g. 53, Vilnius', 'Verkių seniūnija', 18, '2026-06-17 00:00:00', '2026-06-17 10:00:00', '2026-06-17 12:00:00', 'dviese', 'vaikams', '1-3', 'vidus', FALSE, 'p48.jpg'),
(49, 'Bernardinų sodo veiklos', 'Ramus šeimos laisvalaikis parke su pasivaikščiojimu ir poilsiu.', 'B. Radvilaitės g. 8A, Vilnius', 'Senamiestis', 15, '2026-06-18 00:00:00', '2026-06-18 15:00:00', '2026-06-18 17:00:00', '3-5 žmonių', 'vaikams', '1-3', 'laukas', FALSE, 'p49.webp'),
(50, 'Pasiplaukiojimas laivu Nerimi', 'Rami miesto centro pramoga ant vandens poroms ar lankytojams.', 'Prieplauka prie Mindaugo tilto, Vilnius', 'Senamiestis', 13, '2026-06-19 00:00:00', '2026-06-19 20:00:00', '2026-06-19 21:30:00', 'dviese', 'suaugusiems', '1-3', 'laukas', TRUE, 'p50.webp');


SELECT setval('event_id_seq', (SELECT COALESCE(MAX(id), 1) FROM event));

