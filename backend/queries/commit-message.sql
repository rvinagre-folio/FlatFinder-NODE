BEGIN;

INSERT INTO "Message" ("id", "content", "senderId", "threadId", "updatedAt")
VALUES ('novo-uuid-msg', 'Olá, o apartamento ainda está disponível?', 'uuid-sender', 'uuid-thread', NOW());


UPDATE "MessageThread"
SET 
    "lastMessageContent" = 'Olá, o apartamento ainda está disponível?',
    "lastMessageAt" = NOW(),
    "unreadCountTwo" = "unreadCountTwo" + 1,
    "updatedAt" = NOW()
WHERE "id" = 'uuid-thread';

COMMIT;