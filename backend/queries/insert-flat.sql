INSERT INTO "Flat" (
    "id", "title", "description", "city", "rentPrice", 
    "areaSize", "streetName", "streetNumber", "yearBuilt", 
    "features", "ownerId", "updatedAt"
) VALUES (
    'gerar-uuid-aqui-manualmente',
    'Apartamento T3 Vista Rio', 
    'Excelente apartamento renovado...', 
    'Lisboa', 
    1500.00, 
    120, 
    'Av. da Liberdade', 
    '100', 
    2010, 
    '["Wifi", "Garage", "AC"]',
    'uuid-do-dono-aqui', 
    NOW()
) RETURNING id, "createdAt";