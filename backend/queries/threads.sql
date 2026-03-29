SELECT 
    mt.id AS thread_id,
    f.title AS nome_imovel,
    mt."lastMessageContent",
    mt."lastMessageAt",
    P1."firstName" || ' ' || P1."lastName" AS participante_1,
    P2."firstName" || ' ' || P2."lastName" AS participante_2
FROM "MessageThread" mt
JOIN "Flat" f ON mt."flatId" = f.id
JOIN "User" P1 ON mt."participantOneId" = P1.id
JOIN "User" P2 ON mt."participantTwoId" = P2.id
ORDER BY mt."lastMessageAt" DESC
LIMIT 20 OFFSET 0;