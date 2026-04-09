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