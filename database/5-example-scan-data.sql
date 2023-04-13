
-- Add Example QR Codes
INSERT INTO qr_codes (qr_group, code, points, multi_use, individual)
VALUES ("example-scan", "123456", 100,   0, 0),
       ("example-scan", "000000", 200,   1, 1),
       ("example-scan", "111111", 300,  1, 1),
       ("example-scan", "222222", 1,  1, 1),
       ("example-scan", "333333", 1,  1, 1),
       ("example-scan", "444444", 1,  1, 1),
       ("example-scan", "555555", 1,  1, 1),
       ("example-scan", "666666", 1,  1, 1),
       ("example-scan", "777777", 1,  1, 1),
       ("example-scan", "888888", 1,  1, 1),
       ("example-scan", "999999", 1,  1, 1),
       ("example-scan", "101010", 1, 0, 1),
       ("example-scan", "202020", 1, 0, 1),
       ("example-scan", "303030", 1, 0, 1),
       ("example-scan", "404040", 1, 0, 1),
       ("example-scan", "505050", 1, 0, 1);

-- Add a pre-scanned code for testing
INSERT INTO point_entries (point_group, code, colour_team, scanned, watiam, individual, date_of_scan)
VALUES
    ("example-scan", "101010", "Medium Teal", 1, "example-watiam", 1,11);

-- Insert example scans into point entries table for point viewing
-- Let the date of the can be the day of the month because the event will only happen during the month of september 
INSERT INTO point_entries (point_group, code, colour_team, scanned, watiam, individual, date_of_scan) 
VALUES
    ("example-scan", "ex-code-01", "Light Red", 1, "example-watiam", 1, 11),
    ("example-scan", "ex-code-02", "Light Red", 1, "example-watiam", 1, 11),
    ("example-scan", "ex-code-03", "Dark Red", 1, "example-watiam", 1, 11),
    ("example-scan", "ex-code-04", "Dark Red", 1, "example-watiam", 1, 11),
    ("example-scan", "ex-code-05", "Light Orange", 1, "example-watiam", 1, 11),
    ("example-scan", "ex-code-06", "Light Orange",1, "example-watiam", 1,11),
    ("example-scan", "ex-code-07", "Dark Orange", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-08", "Dark Orange", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-09", "Light Yellow", 1, "example-watiam", 1,25),
    ("example-scan", "ex-code-10", "Light Yellow", 1, "example-watiam", 1,25),
    ("example-scan", "ex-code-11", "Dark Yellow", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-12", "Dark Yellow", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-13", "Light Green", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-14", "Light Green", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-15", "Dark Green", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-16", "Dark Green", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-17", "Light Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-18", "Light Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-19", "Dark Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-20", "Dark Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-21", "Light Blue", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-22", "Light Blue", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-23", "Dark Blue", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-24", "Dark Blue", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-25", "Light Purple", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-26", "Light Purple", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-27", "Dark Purple", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-28", "Dark Purple", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-29", "Light Pink", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-30", "Light Pink", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-31", "Dark Pink", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-32", "Dark Pink", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-33", "Light Brown", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-34", "Light Brown", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-35", "Dark Brown", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-36", "Dark Brown", 1, "example-watiam", 1,11),

    ("example-scan", "ex-code-37", "Light Black", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-38", "Light Black", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-39", "Dark Black", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-40", "Dark Black", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-41", "Navy", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-42", "Navy", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-43", "White", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-44", "White", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-45", "Medium Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-46", "Medium Teal", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-47", "Deep Purple", 1, "example-watiam", 1,11),
    ("example-scan", "ex-code-48", "Deep Purple", 1, "example-watiam", 1,11);
