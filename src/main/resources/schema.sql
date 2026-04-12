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

