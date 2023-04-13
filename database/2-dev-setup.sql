
-- Add Example Leaders
INSERT INTO students (watiam, fullname, department, colour_team, position, webmaster) 
VALUES ('REDACTED',   'Austin Milne', 'ME',    'Medium Teal', 'foc',     1), -- Foc 2023
       ('REDACTED',   'REDACTED',     'MGTE',  'Medium Teal', 'foc',     1), -- Foc 2023
       ('REDACTED',   'REDACTED',     'SYDE',  'Medium Teal', 'foc',     1), -- Foc 2023
       ('REDACTED',   'REDACTED',     'CIVE',  'Medium Teal', 'foc',     1), -- Foc 2023
       ('REDACTED',   'REDACTED',     'COMPE', 'Light Teal',  'huge',    1), -- Website Director 2023
       ('REDACTED',   'REDACTED',     'MECTR', 'Light Teal',  'Big',     1), -- Website Director 2023
       ('REDACTED',   'REDACTED',     'MECTR', 'Medium Teal', 'foc',     1); -- Foc 2024
       ('REDACTED',   'REDACTED',     'EE',    'Medium Teal', 'foc',     1); -- Foc 2025

-- Add Example Directors
INSERT INTO directors (watiam, directorship)
VALUES ('REDACTED', 'Website'),
       ('REDACTED', 'Website');

-- Add Example Teams
INSERT INTO teams (colour, team_name, visible, colour_code, hq_location, social_link)
VALUES  ('Light Red',    'Captain Hook',       1, 'lred'   , "DWE 3522",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Red',     'Darth Vader',        1, 'dred'   , "E2 1736",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Orange', 'Swiper',             1, 'lorange', "DWE 2529",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Orange',  'Vector',             1, 'dorange', "DWE 3518",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Yellow', 'Gru',                1, 'lyellow', "DWE 2402",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Yellow',  'Bowser',             1, 'dyellow', "DWE 2527",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Green',  'Joker',              1, 'lgreen' , "RCH 309",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Green',   'Loki',               1, 'dgreen' , "DWE 1501",         "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Teal',   'Dr. Doofenschmirtz', 1, 'lteal'  , "RCH 307",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Teal',    'Plankton',           1, 'dteal'  , "RCH 308",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Blue',   'Fairy Godmother',    1, 'lblue'  , "RCH 305",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Blue',    'Davy Jones',         1, 'dblue'  , "RCH 306",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Purple', 'Thanos',             1, 'lpurple', "RCH 301",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Purple',  'Grimace',            1, 'dpurple', "RCH 302",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Pink',   'Ursula',             1, 'lpink'  , "RCH 110",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Pink',    'Team Rocket',        1, 'dpink'  , "RCH 112",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Brown',  'Scar',               1, 'lbrown' , "RCH 103",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Dark Brown',   'Wile E. Coyote',     1, 'dbrown' , "RCH 105",          "https://www.instagram.com/engorientation?igsh=MWlnZGsyZ24xbnJ3eA=="),
        ('Light Black',  'Agent Smith',        0, 'lblack' , "RCH 211",          "https://www.flickr.com/photos/froshmedia/"),
        ('Dark Black',   'Terminator',         0, 'dblack' , "RCH 211",          "https://www.flickr.com/photos/froshmedia/"),
        ('Navy',         'Medusa',             0, 'navy'   , "CPH 3271",         "https://www.flickr.com/photos/froshmedia/"),
        ('White',        'King Boo',           0, 'prez'   , "The Orifice",      "https://www.flickr.com/photos/froshmedia/"),
        ('Medium Teal',  'FOC',                0, 'foc'    , "The Crying Room",  "https://www.flickr.com/photos/froshmedia/"),
        ('Deep Purple',  'NLDs',               0, 'nld'    , "POETS",            "https://www.flickr.com/photos/froshmedia/");
