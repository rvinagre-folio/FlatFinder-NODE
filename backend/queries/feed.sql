SELECT 
    f.id, 
    f.title, 
    f.city, 
    f."rentPrice", 
    f."createdAt",
    u."firstName", 
    u."lastName", 
    u.email
FROM "Flat" f
JOIN "User" u ON f."ownerId" = u.id
WHERE f."city" = 'Lisboa'
ORDER BY f."createdAt" DESC
LIMIT 20 OFFSET 0;