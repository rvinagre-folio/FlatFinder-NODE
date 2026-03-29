--- TRIGGER 1: ATUALIZAR CONTADOR DE FAVORITOS ---

-- 1. Criar a Função que faz a matemática
CREATE OR REPLACE FUNCTION update_favorite_count()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        -- Se alguém deu like, aumenta o contador do Imóvel
        UPDATE "Flat"
        SET "favoriteCount" = "favoriteCount" + 1
        WHERE id = NEW."flatId";
    ELSIF (TG_OP = 'DELETE') THEN
        -- Se alguém tirou o like, diminui o contador
        UPDATE "Flat"
        SET "favoriteCount" = "favoriteCount" - 1
        WHERE id = OLD."flatId";
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 2. Ligar a Função à Tabela Favorite
CREATE TRIGGER tr_update_favorite_count
AFTER INSERT OR DELETE ON "Favorite"
FOR EACH ROW EXECUTE FUNCTION update_favorite_count();


-- --- TRIGGER 2: ATUALIZAR THREADS QUANDO HÁ MENSAGEM NOVA ---

-- 1. Criar a Função que atualiza a Thread
CREATE OR REPLACE FUNCTION update_thread_on_new_message()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE "MessageThread"
    SET 
        -- Guarda o início da mensagem para mostrar na lista (preview)
        "lastMessageContent" = LEFT(NEW.content, 100),
        
        -- Atualiza a data da última mensagem para ordenar a inbox
        "lastMessageAt" = NEW."createdAt",
        
        -- Lógica para incrementar "Mensagens Não Lidas":
        -- Se quem enviou foi o Participante 1, aumenta o contador do Participante 2
        "unreadCountTwo" = CASE 
            WHEN "participantOneId" = NEW."senderId" THEN "unreadCountTwo" + 1 
            ELSE "unreadCountTwo" 
        END,
        
        -- Se quem enviou foi o Participante 2, aumenta o contador do Participante 1
        "unreadCountOne" = CASE 
            WHEN "participantTwoId" = NEW."senderId" THEN "unreadCountOne" + 1 
            ELSE "unreadCountOne" 
        END
        
    WHERE id = NEW."threadId";
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Ligar a Função à Tabela Message
CREATE TRIGGER tr_new_message_update_thread
AFTER INSERT ON "Message"
FOR EACH ROW EXECUTE FUNCTION update_thread_on_new_message();