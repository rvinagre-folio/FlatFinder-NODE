SELECT 
    m.id, 
    m.content, 
    m."createdAt",
    u."firstName" AS enviada_por
FROM "Message" m
JOIN "User" u ON m."senderId" = u.id
WHERE m."threadId" = 'COLA_AQUI_UM_UUID_DE_UMA_THREAD' 
ORDER BY m."createdAt" DESC
LIMIT 10 OFFSET 0;