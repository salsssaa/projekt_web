-- Skrypt do usunięcia duplikatów kategorii
-- Zostawia tylko jeden rekord dla każdej nazwy (ten z najniższym ID)

DELETE FROM categories a 
USING categories b 
WHERE a.id > b.id AND a.name = b.name;

-- Sprawdzenie ile teraz jest kategorii
SELECT * FROM categories ORDER BY id;
